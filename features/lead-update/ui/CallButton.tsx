'use client';

import { Phone } from 'lucide-react';

import { isClosed, type Lead } from '@/entities/lead';
import { ContactLink } from '@/shared/ui/action/ContactLink';
import { useCalling } from '../model/calling';

export function CallButton({ lead }: { lead: Lead }) {
  const { setCalling } = useCalling();

  return (
    <ContactLink
      variant="primary"
      href={`tel:${lead.phone}`}
      onClick={() => setCalling(!isClosed(lead))}
    >
      <Phone aria-hidden="true" />
      Call
    </ContactLink>
  );
}
