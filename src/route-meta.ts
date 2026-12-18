export type RouteMeta = {
  title: string
  description: string
  path: string
}

export const routeMeta: Record<string, RouteMeta> = {
  home: {
    title: 'Aannemer in Diest | Totaalrenovatie & Woningscan | Dimac',
    description:
      'Een woning kopen of renoveren? Dimac biedt een gratis Quickscan, woningscans ter plaatse, totaalrenovaties en vastgoedontwikkeling in regio Diest.',
    path: '/index.html'
  },
  about: {
    title: 'Over Dimac | Bouwkennis en uitvoering onder één dak',
    description:
      'Dimac ontwikkelt vastgoed en deelt praktijkervaring via woningscans, renovaties en technieken in regio Diest.',
    path: '/about.html'
  },
  services: {
    title: 'Renovatie, bouw en technieken in Diest | Dimac',
    description:
      'Bekijk alle diensten van Dimac: totaalrenovatie, nieuwbouw, badkamers, keukens, technieken, automatisatie, energieoplossingen en binnenafwerking.',
    path: '/services.html'
  },
  vastgoedontwikkeling: {
    title: 'Vastgoedontwikkeling in regio Diest | Dimac',
    description: 'Ontdek hoe Dimac eigen vastgoedprojecten voorbereidt en wat die ervaring betekent voor de aankoop of renovatie van uw woning.',
    path: '/vastgoedontwikkeling.html'
  },
  woningscan: {
    title: 'Woningscan regio Diest | Inzicht vóór renovatie of aankoop | Dimac',
    description:
      'Laat een woningscan uitvoeren door Dimac in ruime regio Diest. Kies een visuele inspectie met digitaal rapport.',
    path: '/woningscan.html'
  },
  quickscan: {
    title: 'Gratis Quickscan | Eerste inzicht in uw woning | Dimac',
    description:
      'Beantwoord gerichte vragen over uw woning of appartement en ontvang een persoonlijke renovatiebarometer en digitaal rapport.',
    path: '/quickscan.html'
  },
  'quickscan-info': {
    title: 'Privacy en voorwaarden Quickscan | Dimac',
    description: 'Lees hoe Dimac gegevens verwerkt en wat de grenzen van de gratis Quickscan zijn.',
    path: '/quickscan-info.html'
  },
  totaalrenovatie: {
    title: 'Totaalrenovatie Diest | Eén plan voor uw hele woning',
    description:
      'Dimac stemt indeling, ruwbouw, technieken en afwerking op elkaar af voor een samenhangende totaalrenovatie in regio Diest.',
    path: '/totaalrenovatie.html'
  },
  nieuwbouw: {
    title: 'Nieuwbouw in regio Diest | Van bouwplan tot oplevering',
    description:
      'Dimac vertaalt uw bouwplan naar een uitvoerbare nieuwbouwwoning met afgestemde ruwbouw, technieken en afwerking.',
    path: '/nieuwbouw.html'
  },
  badkamerrenovatie: {
    title: 'Badkamerrenovatie Diest | Van leidingen tot afwerking',
    description:
      'Een volledige badkamerrenovatie in regio Diest: indeling, leidingen, elektriciteit, ventilatie, tegels en sanitair zorgvuldig afgestemd.',
    path: '/badkamerrenovatie.html'
  },
  keukenrenovatie: {
    title: 'Keukenrenovatie Diest | Indeling, technieken en afwerking',
    description:
      'Dimac verbouwt keukens in regio Diest met aandacht voor looplijnen, verlichting, elektriciteit, sanitair en een verzorgde aansluiting.',
    path: '/keukenrenovatie.html'
  },
  elektriciteit: {
    title: 'Elektriciteitswerken Diest | Renovatie en nieuwbouw',
    description:
      'Elektriciteitswerken voor renovatie en nieuwbouw: van verdeelkast en bekabeling tot verlichting, stopcontacten en voorbereiding op later.',
    path: '/elektriciteit.html'
  },
  sanitair: {
    title: 'Sanitaire werken Diest | Leidingen en toestellen',
    description:
      'Sanitaire leidingen en toestellen voor keuken, badkamer en woning, afgestemd op indeling, verbruik en onderhoudsgemak.',
    path: '/sanitair.html'
  },
  automatisatie: {
    title: 'Woningautomatisatie met Home Assistant | Dimac Diest',
    description:
      'Dimac integreert verlichting, klimaat, energie en beveiliging in Home Assistant voor één overzichtelijk en uitbreidbaar systeem.',
    path: '/automatisatie.html'
  },
  werkwijze: {
    title: 'Werkwijze Dimac | Van analyse tot oplevering | Dimac',
    description:
      'Ontdek hoe Dimac renovatie- en bouwprojecten in regio Diest aanpakt: van eerste analyse en woningscan tot uitvoering en oplevering.',
    path: '/werkwijze.html'
  },
  reviews: {
    title: 'Reviews Dimac | Ervaringen van klanten | Dimac',
    description:
      'Lees hoe klanten Dimac ervaren voor renovatie, badkamers, keukens en totaalprojecten in regio Diest.',
    path: '/reviews.html'
  },
  technieken: {
    title: 'Woningtechnieken Diest | Elektriciteit, automatisatie en energie',
    description:
      'Laat elektriciteit, sanitair, automatisatie en energieoplossingen samen plannen, zodat alle technieken logisch samenwerken.',
    path: '/technieken.html'
  },
  'hernieuwbare-energie': {
    title: 'Energiezuinig renoveren in Diest | Warmtepomp en zonne-energie',
    description:
      'Dimac bekijkt warmtepomp, zonne-energie, isolatie en elektriciteit als één systeem binnen uw renovatie- of bouwproject.',
    path: '/hernieuwbare-energie.html'
  },
  afwerking: {
    title: 'Binnenafwerking Diest | Gyproc, schilderen en vloeren',
    description:
      'Dimac verzorgt de afwerking van woningen in regio Diest, van gyproc en schilderwerken tot vloeren en detailafwerking.',
    path: '/afwerking.html'
  },
  gyprocwerken: {
    title: 'Gyprocwerken Diest | Wanden, plafonds en omkastingen',
    description:
      'Dimac realiseert gyproc werken in regio Diest voor plafonds, scheidingswanden en nette binnenafwerking.',
    path: '/gyprocwerken.html'
  },
  schilderwerken: {
    title: 'Schilderwerken Diest | Voorbereiding en eindafwerking',
    description:
      'Dimac verzorgt schilderwerken in regio Diest met aandacht voor voorbereiding, detail en een duurzaam eindresultaat.',
    path: '/schilderwerken.html'
  },
  vloerwerken: {
    title: 'Vloerwerken Diest | Tegels, vinyl en parket plaatsen',
    description:
      'Dimac plaatst tegelvloeren, vinyl en parket in regio Diest, met aandacht voor ondergrond, legpatroon en nette aansluitdetails.',
    path: '/vloerwerken.html'
  },
  realizations: {
    title: 'Realisaties regio Diest | Renovatieprojecten | Dimac',
    description:
      'Bekijk realisaties van Dimac in regio Diest en ontdek hoe renovatie, technieken en afwerking samenkomen in echte projecten.',
    path: '/realizations.html'
  },
  contact: {
    title: 'Contacteer Dimac | Offerte of woningscan | Dimac',
    description:
      'Vraag een offerte aan of plan een woningscan bij Dimac. Actief in en rond Diest voor renovatie, bouw en technieken.',
    path: '/contact.html'
  },
  'aannemer-diest': {
    title: 'Aannemer in Diest | Renovatie, bouw en technieken',
    description:
      'Dimac realiseert in Diest totaalrenovaties, badkamers, keukens en technieken met lokale werfopvolging.',
    path: '/aannemer-diest.html'
  },
  'aannemer-herk-de-stad': {
    title: 'Aannemer Herk-de-Stad | Renovatie en technieken',
    description:
      'Voor renovatie in Herk-de-Stad brengt Dimac bouwkundige werken, elektriciteit, sanitair en afwerking samen in één planning.',
    path: '/aannemer-herk-de-stad.html'
  },
  'aannemer-paal': {
    title: 'Aannemer in Paal | Renovatie, bouw en afwerking',
    description:
      'Dimac realiseert in Paal renovaties, badkamers, keukens, technieken en binnenafwerking met aandacht voor samenhang en uitvoering.',
    path: '/aannemer-paal.html'
  },
  admin: {
    title: 'Dimac Admin',
    description: 'Beheeromgeving voor Dimac.',
    path: '/admin.html'
  },
  'keepit-preview': {
    title: 'Dimac Preview',
    description: 'Preview omgeving voor Dimac.',
    path: '/keepit-preview.html'
  }
}
