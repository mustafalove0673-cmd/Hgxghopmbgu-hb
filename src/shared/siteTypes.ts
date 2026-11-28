export interface ServiceItem {
  id: string;
  slug: string;
  iconKey:
    | 'water'
    | 'canal'
    | 'drain'
    | 'leak'
    | 'irrigation'
    | 'camera'
    | 'gas'
    | 'radiator'
    | 'underfloor'
    | 'solar'
    | 'bath';
  title: string;
  mobileTitle: string;
  subtitle: string;
  summary: string;
  highlights: string[];
  estimatedResponse: string;
  warranty: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  thumbnailUrl?: string;
  imageAlt?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  location: string;
  year: string;
  imageUrl: string;
  mobileImageUrl?: string;
  thumbnailUrl?: string;
  summary: string;
  deliverables: string[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  avatarUrl: string;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  featured: boolean;
}

export type WorkflowStatus = 'received' | 'contacted' | 'completed';

export type EmailDeliveryStatus = 'queued' | 'sent' | 'pending_gmail_config' | 'failed';

export interface EmailDeliveryMeta {
  status: EmailDeliveryStatus;
  updatedAt: string;
  targetMasked?: string;
}

export interface InquiryRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  phone: string;
  message: string;
  source: 'web-contact' | 'mobile-contact';
  createdAt: string;
  status: WorkflowStatus;
  emailDelivery?: EmailDeliveryMeta;
}

export interface QuoteRequestRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  phone: string;
  district: string;
  serviceId: string;
  serviceTitle: string;
  urgency: 'normal' | 'urgent-24-7';
  notes: string;
  createdAt: string;
  status: WorkflowStatus;
  emailDelivery?: EmailDeliveryMeta;
}

export interface ServicePackageItem {
  id: string;
  tier: string;
  title: string;
  priceLabel: string;
  cadence: string;
  serviceId: string;
  featured: boolean;
  items: string[];
}

export interface ProcessStepItem {
  step: string;
  title: string;
  duration: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  code: string;
  title: string;
  issuer: string;
  validity: string;
}

export interface DistrictCoverageItem {
  id: string;
  name: string;
  etaMinutes: number;
  activeTeams: number;
  zone: string;
}

export interface ThermalSpecItem {
  id: string;
  metric: string;
  label: string;
  detail: string;
}

export interface SiteBootstrapPayload {
  company: {
    name: string;
    phoneDisplay: string;
    phoneHref: string;
    whatsappNumber: string;
    email: string;
    location: string;
    addressDetail: string;
    workingHours: string;
  };
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  packages: ServicePackageItem[];
  processSteps: ProcessStepItem[];
  certifications: CertificationItem[];
  districts: DistrictCoverageItem[];
  thermalSpecs: ThermalSpecItem[];
  stats: {
    completedProjects: number;
    yearsExperience: number;
    totalInquiries: number;
    totalQuotes: number;
  };
}

export interface InquiryInput {
  fullName: string;
  phone: string;
  message: string;
  source?: 'web-contact' | 'mobile-contact';
}

export interface QuoteRequestInput {
  fullName: string;
  phone: string;
  district: string;
  serviceId: string;
  urgency: 'normal' | 'urgent-24-7';
  notes: string;
}

export interface ReviewInput {
  name: string;
  role?: string;
  rating: number;
  comment: string;
}
