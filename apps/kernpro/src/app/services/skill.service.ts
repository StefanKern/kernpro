import { Injectable } from '@angular/core';

export type SkillCategory = 'frontend' | 'programming' | 'styling' | 'backend' | 'tools' | 'ai' | 'automation';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'master';

export interface SkillWord {
  text: string;
  skillLevel: SkillLevel;
  category: SkillCategory;
}

export interface SkillSearchResult {
  skills: SkillWord[];
  explanation?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SkillService {
  private readonly skillWords: SkillWord[] = [
    // Frontend
    { text: 'Angular', skillLevel: 'master', category: 'frontend' },
    { text: 'HTML5', skillLevel: 'expert', category: 'frontend' },
    { text: 'RxJS', skillLevel: 'advanced', category: 'frontend' },
    { text: 'DevExtreme', skillLevel: 'advanced', category: 'frontend' },
    { text: 'Data-heavy Dashboards', skillLevel: 'expert', category: 'frontend' },
    { text: 'Complex Tables & Charts', skillLevel: 'expert', category: 'frontend' },
    { text: 'SSR (Server-Side Rendering)', skillLevel: 'advanced', category: 'frontend' },
    { text: 'i18n (Internationalization)', skillLevel: 'advanced', category: 'frontend' },
    { text: 'Web Performance', skillLevel: 'advanced', category: 'frontend' },
    { text: 'Accessibility (WCAG)', skillLevel: 'intermediate', category: 'frontend' },

    // Programming
    { text: 'TypeScript', skillLevel: 'master', category: 'programming' },
    { text: 'JavaScript', skillLevel: 'expert', category: 'programming' },
    { text: 'C#', skillLevel: 'advanced', category: 'programming' },    
    { text: 'Java', skillLevel: 'intermediate', category: 'programming' },
    { text: 'Python', skillLevel: 'intermediate', category: 'programming' },

    // Styling & Design
    { text: 'CSS3', skillLevel: 'expert', category: 'styling' },
    { text: 'SCSS', skillLevel: 'expert', category: 'styling' },
    { text: 'Material Design', skillLevel: 'advanced', category: 'styling' },
    { text: 'Bootstrap', skillLevel: 'expert', category: 'styling' },
    { text: 'Design Systems', skillLevel: 'advanced', category: 'styling' },
    { text: 'Design Tokens', skillLevel: 'intermediate', category: 'styling' },

    // Backend & Architecture
    { text: '.NET', skillLevel: 'intermediate', category: 'backend' },
    { text: 'Node.js', skillLevel: 'advanced', category: 'backend' },
    { text: 'PostgreSQL', skillLevel: 'advanced', category: 'backend' },
    { text: 'REST API', skillLevel: 'expert', category: 'backend' },
    { text: 'API Design', skillLevel: 'expert', category: 'backend' },
    { text: 'SignalR / WebSockets', skillLevel: 'advanced', category: 'backend' },
    { text: 'Domain-Driven Design (DDD)', skillLevel: 'advanced', category: 'backend' },
    { text: 'Firebase', skillLevel: 'intermediate', category: 'backend' },
    { text: 'OWASP / Web Security', skillLevel: 'intermediate', category: 'backend' },
    { text: 'GDPR Compliance', skillLevel: 'intermediate', category: 'backend' },

    // AI
    { text: 'Claude', skillLevel: 'intermediate', category: 'ai' },
    { text: 'Claude Code', skillLevel: 'intermediate', category: 'ai' },
    { text: 'Agentic AI', skillLevel: 'advanced', category: 'ai' },
    { text: 'AI Agents & Skills', skillLevel: 'advanced', category: 'ai' },
    { text: 'AI Code Review', skillLevel: 'advanced', category: 'ai' },
    { text: 'ChatGPT', skillLevel: 'intermediate', category: 'ai' },
    { text: 'ComfyUI', skillLevel: 'intermediate', category: 'ai' },
    { text: 'Flux', skillLevel: 'intermediate', category: 'ai' },

    // Tools & Testing
    { text: 'NX', skillLevel: 'intermediate', category: 'tools' },
    { text: 'Git', skillLevel: 'advanced', category: 'tools' },
    { text: 'GitLab', skillLevel: 'advanced', category: 'tools' },
    { text: 'GitLab Pipelines', skillLevel: 'advanced', category: 'tools' },
    { text: 'Playwright', skillLevel: 'advanced', category: 'tools' },
    { text: 'Jest / Vitest', skillLevel: 'advanced', category: 'tools' },
    { text: 'npm', skillLevel: 'advanced', category: 'tools' },
    { text: 'VS Code', skillLevel: 'advanced', category: 'tools' },
    { text: 'Helm', skillLevel: 'advanced', category: 'tools' },

    // Automation
    { text: 'n8n', skillLevel: 'intermediate', category: 'automation' },
  ];

  /**
   * Get all skills without filtering
   */
  getAllSkills(): SkillWord[] {
    return [...this.skillWords];
  }

  /**
   * Search skills by text
   * @param searchText The text to search for in skill names
   */
  searchSkillsByText(searchText: string): SkillWord[] {
    const searchLower = searchText.toLowerCase();
    return this.skillWords.filter((skill) => skill.text.toLowerCase().includes(searchLower));
  }

  /**
   * Simple synchronous search for backwards compatibility
   * @param predicate Function to test each skill
   */
  searchSkillsSync(predicate: (skill: SkillWord) => boolean): SkillWord[] {
    return this.skillWords.filter(predicate);
  }

  /**
   * Get skills by category or categories
   * @param categoryOrCategories A single category or an array of categories to filter by
   */
  getSkillsByCategory(categoryOrCategories: SkillCategory | SkillCategory[]): SkillWord[] {
    const categories = Array.isArray(categoryOrCategories) ? categoryOrCategories : [categoryOrCategories];
    return this.skillWords.filter((skill) => categories.includes(skill.category));
  }

  /**
   * Get skills by category or categories as a comma-separated string
   * @param categoryOrCategories A single category or an array of categories to filter by
   */
  getSkillsByCategoryAsString(categoryOrCategories: SkillCategory | SkillCategory[]): string {
    return this.getSkillsByCategory(categoryOrCategories)
      .map((s) => s.text)
      .join(', ');
  }

  /**
   * Get skills by multiple categories
   * @param categories Array of categories to filter by
   */
  getSkillsByCategories(categories: SkillCategory[]): SkillWord[] {
    const order: SkillLevel[] = ['master', 'expert', 'advanced', 'intermediate', 'beginner'];
    return this.skillWords
      .filter((skill) => categories.includes(skill.category))
      .sort((a, b) => order.indexOf(a.skillLevel) - order.indexOf(b.skillLevel));
  }

  /**
   * Get all available categories
   */
  getAvailableCategories(): SkillCategory[] {
    const categories = this.skillWords.map((skill) => skill.category);
    return [...new Set(categories)].sort();
  }

  /**
   * Get skills by skill level
   * @param skillLevel The skill level to filter by
   */
  getSkillsByLevel(skillLevel: SkillLevel): SkillWord[] {
    return this.skillWords.filter((skill) => skill.skillLevel === skillLevel);
  }

  /**
   * Get skills by multiple skill levels
   * @param skillLevels Array of skill levels to filter by
   */
  getSkillsByLevels(skillLevels: SkillLevel[]): SkillWord[] {
    return this.skillWords.filter((skill) => skillLevels.includes(skill.skillLevel));
  }

  /**
   * Get all available skill levels
   */
  getAvailableSkillLevels(): SkillLevel[] {
    const levels = this.skillWords.map((skill) => skill.skillLevel);
    return [...new Set(levels)].sort((a, b) => {
      const order: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'expert', 'master'];
      return order.indexOf(a) - order.indexOf(b);
    });
  }
}
