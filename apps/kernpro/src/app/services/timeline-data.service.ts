import { Injectable } from '@angular/core';

export interface TimelineRole {
  period: string;
  title: string;
}

export interface TimelineItemData {
  id: string;
  logo: string;
  logoWidth?: number;
  logoHeight?: number;
  alt: string;
  time: string;
  headline: string;
  company: string;
  url?: string;
  description: string;
  roles?: TimelineRole[];
}

@Injectable({ providedIn: 'root' })
export class TimelineDataService {
  readonly items: TimelineItemData[] = [
    {
      id: 'pke',
      logo: 'assets/timeline/pke.svg',
      alt: $localize`:@@timeline.pke.alt:PKE Logo`,
      time: $localize`:@@timeline.pke.time:November 2026 - jetzt`,
      headline: $localize`:@@timeline.pke.headline:Frontend Engineer / Platform Services`,
      company: $localize`:@@timeline.pke.company:PKE Holding AG`,
      url: 'https://www.pke.at/',
      description: $localize`:@@timeline.pke.description:Weiterentwicklung von Frontendfunktionalitäten von zentralen Plattformservices, die wesentliche applikationsübergreifende Funktionen unseren Produkten zur Verfügung stellen.`,
    },
    {
      id: 'education',
      logo: 'assets/timeline/education.svg',
      logoWidth: 72,
      logoHeight: 72,
      alt: $localize`:@@timeline.education.alt:Education Icon`,
      time: $localize`:@@timeline.education.time:Juli 2024 - Oktober 2026`,
      headline: $localize`:@@timeline.education.headline:Eltern- und Bildungszeit`,
      company: $localize`:@@timeline.education.company:Persönliche Weiterentwicklung`,
      description: $localize`:@@timeline.education.description:Bewusst Zeit für persönliches Wachstum und Skill-Aufbau genommen. Fokus auf den Ausbau von Wissen in KI-Tools, modernen Frontend-Technologien (mit Schwerpunkt Angular) und Architektur und gleichzeitig wertvolle Zeit mit meiner kleinen Tochter verbracht.`,
    },
    {
      id: 'nts-retail',
      logo: 'assets/timeline/NTS-retail.png',
      alt: $localize`:@@timeline.nts-retail.alt:NTS Retail Logo`,
      time: $localize`:@@timeline.nts-retail.time:Jänner 2019 - Juni 2024`,
      headline: $localize`:@@timeline.nts-retail.headline:Applikation Architekt`,
      company: $localize`:@@timeline.nts-retail.company:NTS Retail`,
      url: 'https://www.ntsretail.com/',
      description: $localize`:@@timeline.nts-retail.description:Entwicklung komplexer "Point of sale (POS)" Lösungen`,
      roles: [
        {
          period: $localize`:@@timeline.nts-retail.role-0.period:Dezember 2021 - Juni 2024:`,
          title: $localize`:@@timeline.nts-retail.role-0.title:Applikation Architekt`,
        },
        {
          period: $localize`:@@timeline.nts-retail.role-1.period:Jänner 2019 - Dezember 2021:`,
          title: $localize`:@@timeline.nts-retail.role-1.title:Senior Frontend Developer`,
        },
      ],
    },
    {
      id: 'kraftwerk',
      logo: 'assets/timeline/kraftwerk.png',
      alt: $localize`:@@timeline.kraftwerk.alt:Kraftwerk Logo`,
      time: $localize`:@@timeline.kraftwerk.time:September 2015 - November 2018`,
      headline: $localize`:@@timeline.kraftwerk.headline:Senior Frontend Developer`,
      company: $localize`:@@timeline.kraftwerk.company:kraftwerk | Agentur für neue Kommunikation`,
      url: 'https://kraftwerk.co.at/',
      description: $localize`:@@timeline.kraftwerk.description:Realisierung unterschiedlichste, spannender Weblösung`,
    },
    {
      id: 'gpn-telecom',
      logo: 'assets/timeline/GPN_Telecom.png',
      alt: $localize`:@@timeline.gpn-telecom.alt:GPN Telecom Logo`,
      time: $localize`:@@timeline.gpn-telecom.time:Mai 2014 - August 2015`,
      headline: $localize`:@@timeline.gpn-telecom.headline:Teamleader`,
      company: $localize`:@@timeline.gpn-telecom.company:GPN- Telecom`,
      url: 'https://www.gpn-telecom.net/',
      description: $localize`:@@timeline.gpn-telecom.description:Entwicklung und Wartung eines Multimandanten Portals für Lync/Skype for Business`,
      roles: [
        {
          period: $localize`:@@timeline.gpn-telecom.role-0.period:November 2014 - August 2015:`,
          title: $localize`:@@timeline.gpn-telecom.role-0.title:Teamleader`,
        },
        {
          period: $localize`:@@timeline.gpn-telecom.role-1.period:Mai 2014 - November 2014:`,
          title: $localize`:@@timeline.gpn-telecom.role-1.title:Fullstack Developer`,
        },
      ],
    },
    {
      id: 'lkww',
      logo: 'assets/timeline/lkww.png',
      alt: $localize`:@@timeline.lkww.alt:LKW Walter Logo`,
      time: $localize`:@@timeline.lkww.time:January 2014 - May 2014`,
      headline: $localize`:@@timeline.lkww.headline:Teamleader`,
      company: $localize`:@@timeline.lkww.company:LKW Walter`,
      url: 'https://www.lkwwalter.com/',
      description: $localize`:@@timeline.lkww.description:Kurzer Ausflug in die Welt der Transportorganisation`,
    },
    {
      id: 'papyrus',
      logo: 'assets/timeline/isis-papyrus.jpg',
      alt: $localize`:@@timeline.papyrus.alt:Papyrus Logo`,
      time: $localize`:@@timeline.papyrus.time:January 2011 - January 2014`,
      headline: $localize`:@@timeline.papyrus.headline:Entwickler`,
      company: $localize`:@@timeline.papyrus.company:Papyrus`,
      url: 'https://www.papyrus.com/',
      description: $localize`:@@timeline.papyrus.description:Masterarbeit, Eye Widget HTML Client, Website Builder und mehr`,
    },
    {
      id: 'fh-wiener-neustadt',
      logo: 'assets/timeline/fh-wiener-neustadt.svg',
      alt: $localize`:@@timeline.fh-wiener-neustadt.alt:FH Wiener Neustadt Logo`,
      time: $localize`:@@timeline.fh-wiener-neustadt.time:September 2006 - January 2011`,
      headline: $localize`:@@timeline.fh-wiener-neustadt.headline:Studium`,
      company: $localize`:@@timeline.fh-wiener-neustadt.company:Fachhochschule Wr. Neustadt`,
      url: 'https://www.fhwn.ac.at/',
      description: $localize`:@@timeline.fh-wiener-neustadt.description:Studium für Informationstechnik, Studienrichtung Technische Informatik`,
      roles: [
        {
          period: $localize`:@@timeline.fh-wiener-neustadt.role-0.period:September 2009 - January 2011:`,
          title: $localize`:@@timeline.fh-wiener-neustadt.role-0.title:Masterstudium`,
        },
        {
          period: $localize`:@@timeline.fh-wiener-neustadt.role-1.period:September 2006 - Juni 2009:`,
          title: $localize`:@@timeline.fh-wiener-neustadt.role-1.title:Bachelorstudium`,
        },
      ],
    },
    {
      id: 'htl-moedling',
      logo: 'assets/timeline/htl-moedling.gif',
      alt: $localize`:@@timeline.htl-moedling.alt:HTL Mödling Logo`,
      time: $localize`:@@timeline.htl-moedling.time:2001 - Juni 2006`,
      headline: $localize`:@@timeline.htl-moedling.headline:Matura`,
      company: $localize`:@@timeline.htl-moedling.company:HTL Mödling`,
      url: 'https://www.htl.moedling.at/',
      description: $localize`:@@timeline.htl-moedling.description:Fünfjährige Ausbildung mit Matura Abschluss`,
    },
  ];

  getItem(id: string | null): TimelineItemData | undefined {
    return this.items.find((item) => item.id === id);
  }
}
