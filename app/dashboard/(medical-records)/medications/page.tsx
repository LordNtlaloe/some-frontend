// app/medications/page.tsx
import { Metadata } from 'next';
import MedicationsManager from '@/components/medications/medications-manager';

export const metadata: Metadata = {
  title: 'Medications - Medical System',
  description: 'Manage and track patient medications and prescriptions',
};

export default function MedicationsPage() {
  return <MedicationsManager />;
}