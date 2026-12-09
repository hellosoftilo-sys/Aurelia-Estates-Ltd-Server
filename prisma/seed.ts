import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import {
  AdminRole,
  InquiryStatus,
  PrismaClient,
  PropertyStatus,
  PropertyType,
} from '../src/generated/prisma/client';
import { seedConstructionMilestones } from './seed-progress';
import { seedInvoices } from './seed-invoices';
import { seedPropertyUnits } from './seed-units';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

async function main() {
  console.log('Seeding Aurelia Estates database with flagship portfolio...');

  const passwordHash = await bcrypt.hash('Admin@123456', 10);

  await prisma.adminUser.upsert({
    where: { email: 'admin@aureliaestates.com' },
    update: {
      name: 'Farhan Rahman',
      passwordHash,
      role: AdminRole.SUPER_ADMIN,
    },
    create: {
      email: 'admin@aureliaestates.com',
      name: 'Farhan Rahman',
      passwordHash,
      role: AdminRole.SUPER_ADMIN,
    },
  });

  await prisma.companyInfo.upsert({
    where: { id: 'default' },
    update: {
      companyName: 'Aurelia Estates Ltd.',
      tagline: 'Timeless Architecture in Dhaka’s Finest Neighbourhoods',
      aboutSummary:
        'Aurelia Estates Ltd. is a premier luxury real estate developer crafting bespoke residences, private diplomatic enclaves, and LEED-certified commercial landmarks across Gulshan, Banani, Baridhara, Dhanmondi, and Bashundhara R/A.',
      mission:
        'To deliver enduring architectural spaces engineered to BNBC 2020 seismic and sustainability standards while honoring transparent handover commitments.',
      vision:
        'To set the benchmark for understated luxury living and responsible urban development across Bangladesh.',
      rehabMembershipNo: 'REHAB-MEM-1482',
      rajukEnlistmentNo: 'RAJUK/DEV/2008/0419',
      yearsOfExperience: 18,
      completedProjects: 42,
      ongoingProjects: 11,
      happyFamilies: 1450,
      phone: '+880 1711-004820',
      whatsappNumber: '8801711004820',
      email: 'concierge@aureliaestates.com',
      officeAddress: 'Aurelia House, Road 71, Gulshan-2, Dhaka 1212, Bangladesh',
      officeHours: 'Saturday – Thursday: 9:30 AM – 6:30 PM',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Gulshan%202%20Dhaka%201212&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.7946,
      longitude: 90.4144,
    },
    create: {
      id: 'default',
      companyName: 'Aurelia Estates Ltd.',
      tagline: 'Timeless Architecture in Dhaka’s Finest Neighbourhoods',
      aboutSummary:
        'Aurelia Estates Ltd. is a premier luxury real estate developer crafting bespoke residences, private diplomatic enclaves, and LEED-certified commercial landmarks across Gulshan, Banani, Baridhara, Dhanmondi, and Bashundhara R/A.',
      mission:
        'To deliver enduring architectural spaces engineered to BNBC 2020 seismic and sustainability standards while honoring transparent handover commitments.',
      vision:
        'To set the benchmark for understated luxury living and responsible urban development across Bangladesh.',
      rehabMembershipNo: 'REHAB-MEM-1482',
      rajukEnlistmentNo: 'RAJUK/DEV/2008/0419',
      yearsOfExperience: 18,
      completedProjects: 42,
      ongoingProjects: 11,
      happyFamilies: 1450,
      phone: '+880 1711-004820',
      whatsappNumber: '8801711004820',
      email: 'concierge@aureliaestates.com',
      officeAddress: 'Aurelia House, Road 71, Gulshan-2, Dhaka 1212, Bangladesh',
      officeHours: 'Saturday – Thursday: 9:30 AM – 6:30 PM',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Gulshan%202%20Dhaka%201212&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.7946,
      longitude: 90.4144,
    },
  });

  const properties = [
    {
      title: 'The Aurelia Crest — Gulshan North',
      slug: 'the-aurelia-crest-gulshan-north',
      status: PropertyStatus.ONGOING,
      type: PropertyType.APARTMENT,
      location: 'Gulshan',
      address: 'Plot 14, Road 84, Gulshan-2, Dhaka 1212',
      pricePerSqft: 34500,
      priceLabel: 'BDT 34,500 / Sqft',
      landArea: '18.5 Katha',
      totalFloors: 'G + 14 (Triple Basement)',
      flatSize: '3,850 – 4,400 Sqft',
      bedrooms: 4,
      bathrooms: 5,
      handoverDate: 'December 2027',
      description:
        'Overlooking tranquil tree-lined avenues in Gulshan North, The Aurelia Crest presents 13 single-unit-per-floor sky residences defined by floor-to-ceiling low-E acoustic glazing, private lift foyers, and cantilevered sky terraces.',
      highlights: [
        'Private elevator lobby & biometric access for every residence',
        'Rooftop heated infinity plunge pool & landscaped sky lounge',
        'Double-glazed acoustic aluminum curtain wall with bronze louvers',
        'BNBC 2020 compliant seismic engineering (5,500 PSI concrete)',
        'Three dedicated EV-ready basement parking bays per residence',
      ],
      exteriorImages: ['/images/prop-gulshan-ext.jpg', '/images/hero-luxury.jpg'],
      interiorImages: [
        '/images/prop-gulshan-int.jpg',
        '/images/prop-banani-int.jpg',
        '/images/prop-interior-lounge.jpg',
      ],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Road%2084%20Gulshan%202%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.7985,
      longitude: 90.4158,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: true,
    },
    {
      title: 'Banani Sanctuary Residences',
      slug: 'banani-sanctuary-residences',
      status: PropertyStatus.COMPLETED,
      type: PropertyType.APARTMENT,
      location: 'Banani',
      address: 'House 28, Road 11, Block F, Banani, Dhaka 1213',
      pricePerSqft: 29500,
      priceLabel: 'BDT 29,500 / Sqft',
      landArea: '12 Katha',
      totalFloors: 'G + 10 (Double Basement)',
      flatSize: '3,350 Sqft',
      bedrooms: 4,
      bathrooms: 4,
      handoverDate: 'Ready for Immediate Handover',
      description:
        'A completed boutique residential collection steps from Banani Lake Park. Crafted with warm Italian travertine accents, expansive wrap-around terraces, Burmese teak joinery, and cross-ventilated living pavilions.',
      highlights: [
        'Ready-to-move-in luxury residences with RAJUK occupancy clearance',
        'Bookmatched Calacatta marble show kitchen & Burmese teak doors',
        'Private residents’ fitness studio, sauna & 24/7 concierge lobby',
        '100% power backup with acoustic European generator enclosure',
      ],
      exteriorImages: ['/images/prop-banani-ext.jpg', '/images/prop-gulshan-ext.jpg'],
      interiorImages: [
        '/images/prop-banani-int.jpg',
        '/images/prop-gulshan-int.jpg',
        '/images/prop-interior-lounge.jpg',
      ],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Banani%20Road%2011%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.7937,
      longitude: 90.4066,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: true,
    },
    {
      title: 'Dhanmondi Lakefront Pavilion',
      slug: 'dhanmondi-lakefront-pavilion',
      status: PropertyStatus.UPCOMING,
      type: PropertyType.APARTMENT,
      location: 'Dhanmondi',
      address: 'Plot 07, Road 9/A, Dhanmondi, Dhaka 1209',
      pricePerSqft: 25000,
      priceLabel: 'BDT 25,000 / Sqft',
      landArea: '14 Katha',
      totalFloors: 'G + 12 (Double Basement)',
      flatSize: '2,850 – 3,150 Sqft',
      bedrooms: 3,
      bathrooms: 4,
      handoverDate: 'June 2028',
      description:
        'Designed for multi-generational serenity overlooking Dhanmondi Lake, this upcoming architectural landmark pairs classical proportions with shaded timber verandas and lush courtyard gardens.',
      highlights: [
        'Uninterrupted panoramic views toward Dhanmondi Lake greens',
        'Double-height arrival atrium with reflective water courtyard',
        'Dedicated library lounge and landscaped rooftop walking track',
        'Rainwater harvesting & solar-assisted common area utilities',
      ],
      exteriorImages: ['/images/prop-dhanmondi-ext.jpg', '/images/prop-banani-ext.jpg'],
      interiorImages: [
        '/images/prop-interior-lounge.jpg',
        '/images/prop-banani-int.jpg',
        '/images/prop-gulshan-int.jpg',
      ],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Dhanmondi%20Road%209A%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.7461,
      longitude: 90.3742,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: true,
    },
    {
      title: 'Baridhara Diplomatic Enclave',
      slug: 'baridhara-diplomatic-enclave',
      status: PropertyStatus.ONGOING,
      type: PropertyType.APARTMENT,
      location: 'Baridhara',
      address: 'Plot 19, Park Road, Baridhara Diplomatic Zone, Dhaka 1212',
      pricePerSqft: 38000,
      priceLabel: 'BDT 38,000 / Sqft',
      landArea: '20 Katha',
      totalFloors: 'G + 9 (Double Basement)',
      flatSize: '5,100 Sqft',
      bedrooms: 4,
      bathrooms: 5,
      handoverDate: 'September 2027',
      description:
        'An ultra-low-density diplomatic residence limited to 9 signature single-floor suites on a premier 20 Katha corner plot. Engineered with discreet perimeter security, dual kitchens, and gallery-grade lighting.',
      highlights: [
        'Only 9 single-floor presidential suites on a 20 Katha corner plot',
        'Diplomatic-grade biometric access & 24/7 command security desk',
        'Separate service elevator, staff quarters & dual show/wet kitchens',
        'Private landscaped garden pavilion and chauffeur waiting lounge',
      ],
      exteriorImages: ['/images/prop-baridhara-ext.jpg', '/images/hero-luxury.jpg'],
      interiorImages: [
        '/images/prop-gulshan-int.jpg',
        '/images/prop-interior-lounge.jpg',
        '/images/prop-banani-int.jpg',
      ],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Baridhara%20Park%20Road%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.8035,
      longitude: 90.4227,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: true,
    },
    {
      title: 'Aurelia Meridian Tower',
      slug: 'aurelia-meridian-tower',
      status: PropertyStatus.COMPLETED,
      type: PropertyType.COMMERCIAL,
      location: 'Gulshan',
      address: 'Plot 45, Gulshan Avenue, Gulshan-1, Dhaka 1212',
      pricePerSqft: 41000,
      priceLabel: 'BDT 41,000 / Sqft',
      landArea: '22 Katha',
      totalFloors: 'G + 18 (Four Basements)',
      flatSize: '6,000 – 12,000 Sqft',
      bedrooms: null,
      bathrooms: 6,
      handoverDate: 'Operational & Ready',
      description:
        'Grade-A corporate headquarters on Gulshan Avenue engineered for multinational enterprises, embassies, and financial institutions. LEED Gold pre-certified curtain facade with intelligent BMS climate automation.',
      highlights: [
        'Column-free 6,000+ Sqft executive floor plates with 13-ft clear height',
        '6 high-speed destination-control Mitsubishi elevators',
        'LEED Gold standard double-glazed solar-control curtain facade',
        '180-seat corporate auditorium & 4-level automated basement parking',
      ],
      exteriorImages: ['/images/prop-commercial-ext.jpg', '/images/hero-luxury.jpg'],
      interiorImages: ['/images/prop-gulshan-int.jpg', '/images/prop-banani-int.jpg'],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Gulshan%20Avenue%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.7808,
      longitude: 90.4161,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: true,
    },
    {
      title: 'Purbachal Emerald Estates',
      slug: 'purbachal-emerald-estates',
      status: PropertyStatus.UPCOMING,
      type: PropertyType.PLOT,
      location: 'Purbachal',
      address: 'Sector 12, Purbachal New Town, Dhaka',
      pricePerSqft: null,
      priceLabel: 'BDT 1.55 Crore / Katha',
      landArea: '5, 7.5 & 10 Katha Plots',
      totalFloors: 'Gated Low-Rise Villa Zone',
      flatSize: '3,600 – 7,200 Sqft Land',
      bedrooms: null,
      bathrooms: null,
      handoverDate: 'March 2027',
      description:
        'Master-planned gated villa plots along Purbachal’s serene boulevard network. Fully demarcated with underground utilities, cobblestone internal avenues, and an exclusive lakeside country club.',
      highlights: [
        'RAJUK-approved residential sector with clear mutation title deed',
        'Underground electrical, fiber optic & storm drainage infrastructure',
        '60-foot landscaped central promenade & lakeside clubhouse',
        '20 minutes from Hazrat Shahjalal International Airport via 300ft expressway',
      ],
      exteriorImages: ['/images/prop-purbachal-ext.jpg', '/images/prop-bashundhara-ext.jpg'],
      interiorImages: ['/images/prop-interior-lounge.jpg', '/images/prop-banani-int.jpg'],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Purbachal%20New%20Town%20Dhaka&t=&z=13&ie=UTF8&iwloc=&output=embed',
      latitude: 23.8415,
      longitude: 90.5105,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: true,
    },
    {
      title: 'Aurelia Courtyard — Bashundhara R/A',
      slug: 'aurelia-courtyard-bashundhara',
      status: PropertyStatus.ONGOING,
      type: PropertyType.APARTMENT,
      location: 'Bashundhara R/A',
      address: 'Plot 214, Road 12, Block I, Bashundhara R/A, Dhaka 1229',
      pricePerSqft: 14800,
      priceLabel: 'BDT 14,800 / Sqft',
      landArea: '24 Katha',
      totalFloors: 'G + 11 (Double Basement)',
      flatSize: '2,450 – 2,950 Sqft',
      bedrooms: 4,
      bathrooms: 4,
      handoverDate: 'March 2028',
      description:
        'A resort-inspired gated residential sanctuary spanning 24 Katha in Bashundhara Block I. Over 55% open landscaped courtyard, central lap pool, and sunlit family residences ideal for modern living.',
      highlights: [
        '55% open green courtyard with central infinity lap pool & cabanas',
        'Walking distance to international schools & Evercare Hospital',
        'Dedicated indoor badminton court, library & children’s splash zone',
        'Flexible 36-month milestone payment plan available',
      ],
      exteriorImages: ['/images/prop-bashundhara-ext.jpg', '/images/prop-dhanmondi-ext.jpg'],
      interiorImages: ['/images/prop-banani-int.jpg', '/images/prop-interior-lounge.jpg'],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Bashundhara%20Residential%20Area%20Block%20I%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.8191,
      longitude: 90.4526,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: false,
    },
    {
      title: 'Aurelia Parkside — Uttara',
      slug: 'aurelia-parkside-uttara',
      status: PropertyStatus.COMPLETED,
      type: PropertyType.APARTMENT,
      location: 'Uttara',
      address: 'House 16, Road 13, Sector 4, Uttara, Dhaka 1230',
      pricePerSqft: 15800,
      priceLabel: 'BDT 15,800 / Sqft',
      landArea: '10 Katha',
      totalFloors: 'G + 9 (Single Basement)',
      flatSize: '2,380 Sqft',
      bedrooms: 3,
      bathrooms: 4,
      handoverDate: 'Ready for Immediate Handover',
      description:
        'Facing Sector 4 park greens in Uttara, Aurelia Parkside offers quiet, sunlit three-bedroom homes with wide south-facing balconies, solid teak joinery, and effortless access to Metro Rail.',
      highlights: [
        'Ready apartments facing serene Sector 4 community park',
        '5 minutes from Uttara North Metro Station & Airport Road',
        'South-facing living spaces maximizing winter sun & summer breeze',
        'Full RAJUK occupancy certificate & bank loan eligibility',
      ],
      exteriorImages: ['/images/prop-banani-ext.jpg', '/images/prop-dhanmondi-ext.jpg'],
      interiorImages: ['/images/prop-interior-lounge.jpg', '/images/prop-gulshan-int.jpg'],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Uttara%20Sector%204%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.8682,
      longitude: 90.4021,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: false,
    },
    {
      title: 'Aurelia Atelier — Kamal Ataturk Ave',
      slug: 'aurelia-atelier-commercial-banani',
      status: PropertyStatus.ONGOING,
      type: PropertyType.COMMERCIAL,
      location: 'Banani',
      address: 'Plot 62, Kamal Ataturk Avenue, Banani, Dhaka 1213',
      pricePerSqft: 36500,
      priceLabel: 'BDT 36,500 / Sqft',
      landArea: '15 Katha',
      totalFloors: 'G + 15 (Triple Basement)',
      flatSize: '4,200 – 8,400 Sqft',
      bedrooms: null,
      bathrooms: 4,
      handoverDate: 'November 2027',
      description:
        'Boutique Grade-A commercial and flagship retail address on Kamal Ataturk Avenue. Featuring double-height luxury showroom frontage, smart access control, and panoramic executive office floors.',
      highlights: [
        'Prime Kamal Ataturk Avenue frontage with 22-ft showroom height',
        'Dedicated VIP drop-off bay and valet basement management',
        'Raised smart flooring & centralized VRF climate architecture',
        'Fire-rated pressurized staircases & NFPA-compliant sprinkler system',
      ],
      exteriorImages: ['/images/prop-commercial-ext.jpg', '/images/prop-baridhara-ext.jpg'],
      interiorImages: ['/images/prop-gulshan-int.jpg', '/images/prop-banani-int.jpg'],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Kamal%20Ataturk%20Avenue%20Banani%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      latitude: 23.794,
      longitude: 90.4043,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: false,
    },
    {
      title: 'Aurelia Horizon — Jolshiri Abashon',
      slug: 'aurelia-horizon-jolshiri-plots',
      status: PropertyStatus.ONGOING,
      type: PropertyType.PLOT,
      location: 'Jolshiri Abashon',
      address: 'Sector 9, Jolshiri Abashon, Dhaka',
      pricePerSqft: null,
      priceLabel: 'BDT 1.35 Crore / Katha',
      landArea: '5 Katha Lakefront Plots',
      totalFloors: 'Custom Villa Development Zone',
      flatSize: '3,600 Sqft Land',
      bedrooms: null,
      bathrooms: null,
      handoverDate: 'August 2027',
      description:
        'Exclusive lakefront 5 Katha residential plots in Sector 9 of Jolshiri Abashon, curated for bespoke private villas with uninterrupted waterfront vistas and wide tree-lined avenues.',
      highlights: [
        'Corner & lake-facing 5 Katha plots with immediate boundary demarcation',
        'Turnkey custom architectural villa design advisory included',
        'Direct connectivity to 300ft Purbachal Expressway & Madani Avenue',
        'Eco-friendly master plan with 40% green & water-body allocation',
      ],
      exteriorImages: ['/images/prop-purbachal-ext.jpg', '/images/prop-dhanmondi-ext.jpg'],
      interiorImages: ['/images/prop-interior-lounge.jpg', '/images/prop-gulshan-int.jpg'],
      floorPlanImage: '/images/floorplan-luxury-apt.svg',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Jolshiri%20Abashon%20Dhaka&t=&z=14&ie=UTF8&iwloc=&output=embed',
      latitude: 23.8132,
      longitude: 90.4912,
      brochureUrl: '/brochures/aurelia-brochure-sample.pdf',
      isFeatured: false,
    },
  ];

  const createdProperties = [];
  for (const prop of properties) {
    const record = await prisma.property.upsert({
      where: { slug: prop.slug },
      update: prop,
      create: prop,
    });
    createdProperties.push(record);
  }

  const bySlug = new Map(createdProperties.map((p) => [p.slug, p]));

  const sampleInquiries = [
    {
      name: 'Tariq Mahmood',
      phone: '+880 1712-883410',
      email: 'tariq.mahmood@example.com',
      slug: 'the-aurelia-crest-gulshan-north',
      message:
        'Interested in a 4,400 sqft upper-floor sky residence. Please share the milestone payment schedule and arrange a private site tour.',
      visitDate: new Date('2026-12-18T11:00:00Z'),
      status: InquiryStatus.NEW,
      assignedAdvisor: null,
      followUpDate: new Date('2026-12-11T05:00:00Z'),
      source: 'Website',
      priority: 'HIGH',
      budgetBdt: 151800000,
      unitInterest: '12A • 4,400 Sqft',
      adminNotes: null,
    },
    {
      name: 'Nadia Karim',
      phone: '+880 1819-442910',
      email: 'nadia.karim@example.com',
      slug: 'banani-sanctuary-residences',
      message:
        'Looking for ready-to-move apartments in Banani. Would like to inspect the 3,350 sqft model suite this Saturday afternoon.',
      visitDate: new Date('2026-12-14T15:00:00Z'),
      status: InquiryStatus.VISIT_SCHEDULED,
      assignedAdvisor: 'Sadia Islam',
      followUpDate: new Date('2026-12-13T09:00:00Z'),
      source: 'Referral',
      priority: 'HIGH',
      budgetBdt: 98825000,
      unitInterest: '7A • 3,350 Sqft',
      adminNotes: 'Confirmed viewing with Senior Advisor at 3:30 PM on Saturday.',
    },
    {
      name: 'Apex Capital Holdings Ltd.',
      phone: '+880 1911-309200',
      email: 'realestate@apexcapital.example.com',
      slug: 'aurelia-meridian-tower',
      message:
        'We require two contiguous corporate floors (12,000+ sqft) for our Dhaka headquarters. Requesting floor plates and handover dossier.',
      visitDate: new Date('2026-12-20T10:30:00Z'),
      status: InquiryStatus.NEGOTIATION,
      assignedAdvisor: 'Farhan Rahman',
      followUpDate: new Date('2026-12-12T06:00:00Z'),
      source: 'Broker',
      priority: 'HIGH',
      budgetBdt: 246000000,
      unitInterest: 'L12 & L14 • 12,000 Sqft',
      adminNotes: 'Submitted bespoke dual-floor term sheet; reviewing 15% down payment terms.',
    },
    {
      name: 'Barrister Zafar Iqbal',
      phone: '+44 7700 900412',
      email: 'zafar.iqbal.uk@example.com',
      slug: 'baridhara-diplomatic-enclave',
      message:
        'NRB buyer based in London. Looking for an ultra-low-density diplomatic suite in Baridhara for my family. Can schedule a Zoom walkthrough.',
      visitDate: new Date('2026-12-22T14:00:00Z'),
      status: InquiryStatus.NEW,
      assignedAdvisor: 'Nusrat Jahan',
      followUpDate: new Date('2026-12-14T08:00:00Z'),
      source: 'WhatsApp',
      priority: 'MEDIUM',
      budgetBdt: 193800000,
      unitInterest: '8A • 5,100 Sqft',
      adminNotes: 'Sent NRB virtual tour link and floor plan dossier via WhatsApp.',
    },
    {
      name: 'Dr. Mahmudul Hasan',
      phone: '+880 1755-612098',
      email: 'm.hasan@example.com',
      slug: 'dhanmondi-lakefront-pavilion',
      message:
        'Requesting pre-launch allocation pricing for a lake-facing 3,150 sqft unit at Dhanmondi Lakefront Pavilion.',
      visitDate: new Date('2026-12-19T16:00:00Z'),
      status: InquiryStatus.VISIT_SCHEDULED,
      assignedAdvisor: 'Tanvir Ahmed',
      followUpDate: new Date('2026-12-15T10:00:00Z'),
      source: 'Phone Call',
      priority: 'MEDIUM',
      budgetBdt: 78750000,
      unitInterest: '9A • 3,150 Sqft',
      adminNotes: 'Dispatched brochure PDF; site briefing scheduled for Friday afternoon.',
    },
    {
      name: 'Samira & Tanvir Chowdhury',
      phone: '+880 1711-942105',
      email: 'samira.chowdhury@example.com',
      slug: 'aurelia-courtyard-bashundhara',
      message:
        'Interested in a 4-bedroom courtyard-facing residence with home loan assistance from Standard Chartered.',
      visitDate: new Date('2026-12-16T11:30:00Z'),
      status: InquiryStatus.NEGOTIATION,
      assignedAdvisor: 'Sadia Islam',
      followUpDate: new Date('2026-12-10T07:00:00Z'),
      source: 'Walk-in',
      priority: 'HIGH',
      budgetBdt: 40256000,
      unitInterest: '6B • 2,720 Sqft',
      adminNotes: 'Connected family with SCB mortgage partner; negotiating Unit 6B pricing.',
    },
    {
      name: 'Engr. Ashraful Alam',
      phone: '+1 416-555-0194',
      email: 'ashraful.toronto@example.com',
      slug: 'purbachal-emerald-estates',
      message:
        'Inquiring about 7.5 Katha corner villa plots in Sector 12 Purbachal. Please share RAJUK mutation verification copies.',
      visitDate: null,
      status: InquiryStatus.BOOKED,
      assignedAdvisor: 'Farhan Rahman',
      followUpDate: new Date('2026-12-17T09:30:00Z'),
      source: 'Website',
      priority: 'HIGH',
      budgetBdt: 116250000,
      unitInterest: 'Plot P-12B • 7.5 Katha',
      adminNotes: 'Token booking confirmed for Plot P-12B; preparing allotment letter.',
    },
    {
      name: 'Nordic Apparel Sourcing',
      phone: '+880 1844-220911',
      email: 'operations@nordicapparel.example.com',
      slug: 'aurelia-atelier-commercial-banani',
      message:
        'Seeking 4,200 sqft executive office space on Kamal Ataturk Avenue with 4 reserved basement parking bays.',
      visitDate: new Date('2026-12-21T12:00:00Z'),
      status: InquiryStatus.BOOKED,
      assignedAdvisor: 'Tanvir Ahmed',
      followUpDate: new Date('2026-12-18T11:00:00Z'),
      source: 'Broker',
      priority: 'HIGH',
      budgetBdt: 233600000,
      unitInterest: 'L9-FULL • 6,400 Sqft',
      adminNotes: 'Booking deposit cleared for Level 9 full executive wing.',
    },
    {
      name: 'Brig. Gen. (Retd.) Kamrul Huda',
      phone: '+880 1715-503812',
      email: 'k.huda@example.com',
      slug: 'aurelia-horizon-jolshiri-plots',
      message:
        'Interested in reserving a lake-facing 5 Katha plot in Sector 9 Jolshiri Abashon.',
      visitDate: new Date('2026-12-10T10:00:00Z'),
      status: InquiryStatus.CLOSED,
      assignedAdvisor: 'Farhan Rahman',
      followUpDate: null,
      source: 'Referral',
      priority: 'MEDIUM',
      budgetBdt: 67500000,
      unitInterest: 'Plot J-09A • 5 Katha',
      adminNotes: 'Allotment dossier signed and registration completed.',
    },
    {
      name: 'Farhana Yasmin',
      phone: '+880 1914-778230',
      email: 'farhana.yasmin@example.com',
      slug: 'aurelia-parkside-uttara',
      message:
        'Would like to inspect the ready park-facing apartment in Uttara Sector 4 with my parents.',
      visitDate: new Date('2026-12-08T15:30:00Z'),
      status: InquiryStatus.CLOSED,
      assignedAdvisor: 'Nusrat Jahan',
      followUpDate: null,
      source: 'Facebook Ads',
      priority: 'LOW',
      budgetBdt: 37604000,
      unitInterest: '6A • 2,380 Sqft',
      adminNotes: 'Handover paperwork finalized with BRAC Bank home loan.',
    },
  ];

  const syncedInquiries = [];
  for (const item of sampleInquiries) {
    const prop = bySlug.get(item.slug);
    const existing = await prisma.inquiry.findFirst({
      where: {
        phone: item.phone,
        preferredProperty: prop?.title ?? null,
      },
    });
    if (existing) {
      const updated = await prisma.inquiry.update({
        where: { id: existing.id },
        data: {
          status: item.status,
          assignedAdvisor: item.assignedAdvisor,
          followUpDate: item.followUpDate,
          source: item.source,
          priority: item.priority,
          budgetBdt: item.budgetBdt,
          unitInterest: item.unitInterest,
          adminNotes: item.adminNotes,
        },
      });
      syncedInquiries.push(updated);
    } else {
      const created = await prisma.inquiry.create({
        data: {
          name: item.name,
          phone: item.phone,
          email: item.email,
          propertyId: prop?.id ?? null,
          preferredProperty: prop?.title ?? null,
          message: item.message,
          visitDate: item.visitDate,
          status: item.status,
          assignedAdvisor: item.assignedAdvisor,
          followUpDate: item.followUpDate,
          source: item.source,
          priority: item.priority,
          budgetBdt: item.budgetBdt,
          unitInterest: item.unitInterest,
          adminNotes: item.adminNotes,
        },
      });
      syncedInquiries.push(created);
    }
  }

  const totalUnits = await seedPropertyUnits(prisma, createdProperties);
  const totalMilestones = await seedConstructionMilestones(prisma, createdProperties);
  const totalInvoices = await seedInvoices(prisma, syncedInquiries);
  console.log(
    `Seed completed: ${createdProperties.length} properties, ${totalUnits} units, ${totalMilestones} milestones & ${totalInvoices} invoices synced.`,
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
