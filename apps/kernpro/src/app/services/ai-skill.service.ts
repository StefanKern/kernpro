import { Injectable, inject } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app';
import { getAI, getGenerativeModel, GenerativeModel, Schema } from '@angular/fire/ai';
import { SkillService, SkillCategory, SkillLevel, SkillWord } from './skill.service';

export interface AiSkillResponse {
  skills: SkillWord[];
  explanation?: string;
  translationKey?: string;
  translationParams?: Record<string, string>;
}

export interface TranslationResponse {
  translationKey: string;
  translationParams?: Record<string, string>;
}

export interface SimilarSkillsResponse {
  skills: SkillWord[];
  translationKey: string;
  translationParams?: Record<string, string>;
}

interface StructuredSkillResponse {
  matchedSkills?: string[];
  translationKey?: string;
  requestedSkill?: string;
  explanation?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AiSkillService {
  private readonly firebaseApp = inject(FirebaseApp);
  private readonly skillService = inject(SkillService);
  private readonly model: GenerativeModel;

  constructor() {
    // Initialize Firebase AI
    const ai = getAI(this.firebaseApp);
    const systemInstruction = this.generateSystemInstruction();

    const responseSchema = Schema.object({
      properties: {
        matchedSkills: Schema.array({
          description:
            'Names of skills from the available portfolio that match the user query. Must match the exact text of available skills.',
          items: Schema.string(),
        }),
        translationKey: Schema.enumString({
          enum: [
            'NONE',
            'NO_EXPERIENCE_WITH_SKILL',
            'UNCLEAR_QUERY',
            'GIBBERISH_INPUT',
            'NO_MATCHING_SKILLS',
            'PROGRAMMING_FALLBACK',
            'FRONTEND_FALLBACK',
            'BACKEND_FALLBACK',
            'STYLING_FALLBACK',
            'TOOLS_FALLBACK',
            'AI_FALLBACK',
            'AUTOMATION_FALLBACK',
            'DEFAULT_FALLBACK',
          ],
          description:
            'Set to NONE if matching skills are found in the portfolio. If the requested technology is not in the portfolio, choose the appropriate FALLBACK key (e.g. FRONTEND_FALLBACK for React/Vue, PROGRAMMING_FALLBACK for Java/Rust/Go, BACKEND_FALLBACK for SQL/Django, TOOLS_FALLBACK for Docker/K8s, etc.). For unclear or gibberish input, use UNCLEAR_QUERY or GIBBERISH_INPUT.',
        }),
        requestedSkill: Schema.string({
          description:
            'The specific technology name the user asked about that is NOT in the portfolio (for fallback messaging, e.g., "React", "Java", "Docker").',
        }),
        explanation: Schema.string({
          description: 'Optional friendly explanation of the match or recommendation.',
        }),
      },
      optionalProperties: ['requestedSkill', 'explanation'],
    });

    this.model = getGenerativeModel(ai, {
      model: 'gemini-3.8-flash',
      systemInstruction: systemInstruction,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });
  }

  /**
   * AI-powered skill search using natural language queries and structured JSON response
   * @param query Natural language query like "web technologies", "programming skills", "React", etc.
   */
  async searchSkills(query: string): Promise<AiSkillResponse> {
    try {
      const result = await this.model.generateContent(query);
      const responseText = result.response.text();
      const parsed = JSON.parse(responseText) as StructuredSkillResponse;

      const translationKey =
        parsed.translationKey && parsed.translationKey !== 'NONE' ? parsed.translationKey : undefined;

      if (translationKey) {
        const translationParams = this.buildTranslationParams(translationKey, query, parsed.requestedSkill);
        let skills = this.resolveSkillsByNames(parsed.matchedSkills);
        if (skills.length === 0) {
          skills = this.getFallbackSkillsForKey(translationKey);
        }
        return {
          skills,
          translationKey,
          translationParams,
          explanation: parsed.explanation,
        };
      }

      let matchedSkills = this.resolveSkillsByNames(parsed.matchedSkills);
      if (matchedSkills.length === 0) {
        matchedSkills = this.matchSkillsByCategoryQuery(query);
        if (matchedSkills.length === 0) {
          matchedSkills = this.skillService.searchSkillsByText(query);
          if (matchedSkills.length === 0) {
            matchedSkills = this.skillService.getAllSkills();
          }
        }
      }

      return {
        skills: matchedSkills,
        explanation: parsed.explanation,
      };
    } catch (error) {
      console.error('AI search failed, falling back to simple search:', error);
      // Try category match first (e.g. "frontend", "programming", "backend", etc.)
      const categorySkills = this.matchSkillsByCategoryQuery(query);
      if (categorySkills.length > 0) {
        return { skills: categorySkills };
      }

      // Try text match
      const fallbackResults = this.skillService.searchSkillsByText(query);
      if (fallbackResults.length > 0) {
        return { skills: fallbackResults };
      }

      // Fall back to finding similar or alternative skills
      const similarSkillsResult = this.findSimilarSkills(query, 'general');
      return {
        skills: similarSkillsResult.skills,
        translationKey: similarSkillsResult.translationKey,
        translationParams: similarSkillsResult.translationParams,
      };
    }
  }

  /**
   * Match skills when the query refers to a known portfolio category or related domain term
   */
  private matchSkillsByCategoryQuery(query: string): SkillWord[] {
    const q = query.toLowerCase();
    const queryToCategories: Record<string, SkillCategory[]> = {
      frontend: ['frontend', 'styling'],
      web: ['frontend', 'styling'],
      programming: ['programming'],
      programmieren: ['programming'],
      sprache: ['programming'],
      backend: ['backend'],
      server: ['backend'],
      styling: ['styling'],
      design: ['styling'],
      css: ['styling'],
      tool: ['tools'],
      werkzeug: ['tools'],
      ai: ['ai'],
      ki: ['ai'],
      'künstliche intelligenz': ['ai'],
      artificial: ['ai'],
      automation: ['automation'],
      automatisierung: ['automation'],
      workflow: ['automation'],
    };

    const matchedCategories = new Set<SkillCategory>();
    for (const [keyword, categories] of Object.entries(queryToCategories)) {
      if (q.includes(keyword)) {
        for (const cat of categories) {
          matchedCategories.add(cat);
        }
      }
    }

    if (matchedCategories.size > 0) {
      return this.skillService.getSkillsByCategories([...matchedCategories]);
    }
    return [];
  }

  /**
   * Resolve skill names returned by the model to portfolio SkillWord objects
   */
  private resolveSkillsByNames(names?: string[]): SkillWord[] {
    if (!names || names.length === 0) {
      return [];
    }
    const allSkills = this.skillService.getAllSkills();
    const normalizedNames = new Set(names.map((n) => n.trim().toLowerCase()));
    return allSkills.filter((skill) => normalizedNames.has(skill.text.toLowerCase()));
  }

  /**
   * Get alternative portfolio skills for fallback translation keys
   */
  private getFallbackSkillsForKey(translationKey: string): SkillWord[] {
    switch (translationKey) {
      case 'PROGRAMMING_FALLBACK':
        return this.skillService.getSkillsByCategory('programming');
      case 'FRONTEND_FALLBACK':
        return this.skillService
          .getAllSkills()
          .filter((skill) => ['frontend', 'programming', 'styling'].includes(skill.category));
      case 'BACKEND_FALLBACK':
        return this.skillService.getAllSkills().filter((skill) => ['backend', 'programming'].includes(skill.category));
      case 'STYLING_FALLBACK':
        return this.skillService.getSkillsByCategory('styling');
      case 'TOOLS_FALLBACK':
        return this.skillService.getSkillsByCategory('tools');
      case 'AI_FALLBACK':
        return this.skillService.getSkillsByCategory('ai');
      case 'AUTOMATION_FALLBACK':
        return this.skillService.getSkillsByCategory('automation');
      default:
        return [];
    }
  }

  /**
   * Build translation parameters for the localized response template
   */
  private buildTranslationParams(
    translationKey: string,
    query: string,
    requestedSkill?: string
  ): Record<string, string> {
    const skill = requestedSkill?.trim() || query;
    const skillsByCategory = this.skillService
      .getAvailableCategories()
      .map(
        (category: SkillCategory) =>
          `${category}: ${this.skillService
            .getSkillsByCategory(category)
            .map((s: SkillWord) => s.text)
            .join(', ')}`
      )
      .join(' | ');

    return {
      skill,
      query,
      skillsByCategory,
      categories: this.skillService.getAvailableCategories().join(', '),
    };
  }

  /**
   * Generate dynamic system instruction based on actual skills
   */
  private generateSystemInstruction(): string {
    const skillsByCategory = this.skillService
      .getAvailableCategories()
      .map((category) => {
        const skills = this.skillService.getSkillsByCategory(category);
        const skillNames = skills.map((s) => s.text).join(', ');
        return `    - ${this.capitalizeFirst(category)}: ${skillNames}`;
      })
      .join('\n');

    const skillLevels: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'expert', 'master'];
    const skillsByLevel = skillLevels
      .map((level) => {
        const skills = this.skillService.getSkillsByLevel(level);
        const skillNames = skills.map((s) => s.text).join(', ');
        return `    - ${this.capitalizeFirst(level)}: ${skillNames}`;
      })
      .join('\n');

    return `You are an intelligent skill categorization assistant for a developer's portfolio.
You analyze natural language queries about skills, technology categories, proficiency levels, and development domains, and return a structured JSON response.

Available skills in the developer's portfolio by category:
${skillsByCategory}

Available skills in the developer's portfolio by proficiency level:
${skillsByLevel}

Instructions for output:
1. When the user asks about a skill category (e.g., "frontend", "web technologies", "programming languages", "backend", "styling/css", "tools", "AI", "automation"):
   - Set "matchedSkills" to the exact names of all portfolio skills in that category/domain.
   - Set "translationKey" to "NONE".

2. When the user asks about a skill level (e.g., "beginner", "intermediate", "advanced", "expert", "master"):
   - Set "matchedSkills" to the exact names of all portfolio skills matching that level.
   - Set "translationKey" to "NONE".

3. When the user asks for all skills (e.g., "all skills", "everything you know"):
   - Set "matchedSkills" to all skill names in the portfolio.
   - Set "translationKey" to "NONE".

4. When the user asks about a specific technology that IS in the portfolio (e.g., "Angular", "TypeScript", "Python", "C#", "Firebase", "n8n", etc.):
   - Set "matchedSkills" to that skill (and closely related portfolio skills).
   - Set "translationKey" to "NONE".

5. When the user asks about a technology that is NOT in the portfolio:
   - Identify the technology domain and select the appropriate fallback translationKey:
     * Frontend framework/library (e.g., React, Vue, Svelte, Next.js) → "FRONTEND_FALLBACK"
     * Programming language (e.g., Java, C++, Rust, Go, Swift, Kotlin, PHP, Ruby) → "PROGRAMMING_FALLBACK"
     * Backend/database/API (e.g., SQL, PostgreSQL, MongoDB, GraphQL, Django, Spring, Express) → "BACKEND_FALLBACK"
     * Styling/design (e.g., Tailwind, Sass, Less, UI/UX, Figma) → "STYLING_FALLBACK"
     * DevOps/tools/cloud (e.g., Docker, Kubernetes, AWS, Azure, GCP, Jenkins, Terraform) → "TOOLS_FALLBACK"
     * AI/ML (e.g., OpenAI, LangChain, PyTorch, TensorFlow, HuggingFace) → "AI_FALLBACK"
     * Automation (e.g., Zapier, Make, Airflow) → "AUTOMATION_FALLBACK"
     * Any other known technology not in portfolio → "NO_EXPERIENCE_WITH_SKILL"
   - Set "requestedSkill" to the requested technology name.
   - Set "matchedSkills" to the most relevant alternative skills from the portfolio (e.g., for React: ["Angular", "TypeScript", "HTML5", "CSS3"]).

6. When the user query is gibberish or random typing (e.g., "asdfghjkl", "12345"):
   - Set "translationKey" to "GIBBERISH_INPUT".
   - Set "matchedSkills" to [].

7. When the user query is vague, ambiguous, or unclear:
   - Set "translationKey" to "UNCLEAR_QUERY".
   - Set "matchedSkills" to [].

8. When the query is a clear question but does not match any technology or domain:
   - Set "translationKey" to "NO_MATCHING_SKILLS".
   - Set "matchedSkills" to [].`;
  }

  /**
   * Utility method to capitalize first letter
   */
  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Find skills that are similar or related to the requested skill using category-based fallbacks
   */
  private findSimilarSkills(requestedSkill: string, skillCategory: string): SimilarSkillsResponse {
    const combined = `${requestedSkill} ${skillCategory}`.toLowerCase();

    // Category-based fallbacks - determine which category the skill belongs to
    if (combined.includes('programming') || combined.includes('language')) {
      const programmingSkills = this.skillService.getSkillsByCategory('programming');
      return {
        skills: programmingSkills,
        translationKey: 'PROGRAMMING_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (
      combined.includes('frontend') ||
      combined.includes('framework') ||
      combined.includes('react') ||
      combined.includes('vue') ||
      combined.includes('svelte')
    ) {
      const frontendSkills = this.skillService
        .getAllSkills()
        .filter((skill) => ['frontend', 'programming', 'styling'].includes(skill.category));
      return {
        skills: frontendSkills,
        translationKey: 'FRONTEND_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (
      combined.includes('backend') ||
      combined.includes('server') ||
      combined.includes('database') ||
      combined.includes('api')
    ) {
      const backendSkills = this.skillService
        .getAllSkills()
        .filter((skill) => ['backend', 'programming'].includes(skill.category));
      return {
        skills: backendSkills,
        translationKey: 'BACKEND_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (
      combined.includes('styling') ||
      combined.includes('css') ||
      combined.includes('design') ||
      combined.includes('ui')
    ) {
      const stylingSkills = this.skillService.getSkillsByCategory('styling');
      return {
        skills: stylingSkills,
        translationKey: 'STYLING_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (
      combined.includes('tool') ||
      combined.includes('build') ||
      combined.includes('bundler') ||
      combined.includes('dev')
    ) {
      const toolSkills = this.skillService.getSkillsByCategory('tools');
      return {
        skills: toolSkills,
        translationKey: 'TOOLS_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (
      combined.includes('ai') ||
      combined.includes('artificial') ||
      combined.includes('machine learning') ||
      combined.includes('llm')
    ) {
      const aiSkills = this.skillService.getSkillsByCategory('ai');
      return {
        skills: aiSkills,
        translationKey: 'AI_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (combined.includes('automation') || combined.includes('workflow') || combined.includes('pipeline')) {
      const automationSkills = this.skillService.getSkillsByCategory('automation');
      return {
        skills: automationSkills,
        translationKey: 'AUTOMATION_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    if (combined.includes('cloud') || combined.includes('deployment') || combined.includes('infrastructure')) {
      const cloudSkills = this.skillService
        .getAllSkills()
        .filter((skill) => ['backend', 'tools'].includes(skill.category));
      return {
        skills: cloudSkills,
        translationKey: 'BACKEND_FALLBACK',
        translationParams: { skill: requestedSkill },
      };
    }

    // Default fallback
    return {
      skills: [],
      translationKey: 'DEFAULT_FALLBACK',
      translationParams: { skill: requestedSkill },
    };
  }
}
