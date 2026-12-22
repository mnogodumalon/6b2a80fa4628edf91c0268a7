import type { Beurteilungen, Mitarbeiter } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface BeurteilungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Beurteilungen;
  /** N:1-Ziel „Mitarbeiter": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  mitarbeiterList: Mitarbeiter[];
  /** Klick auf die Mitarbeiter-Relation → overlay.push auf dessen Detail. */
  onOpenMitarbeiter?: (record: Mitarbeiter) => void;
}

export function BeurteilungenDetails({
  record,
  mitarbeiterList,
  onOpenMitarbeiter,
}: BeurteilungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const mitarbeiterTarget = mitarbeiterList.find(r => r.record_id === extractRecordId(record.fields.mitarbeiter));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('beurteilungen', 'datum')} value={record.fields.datum} format="date" />
        <RecordField label={fieldLabel('beurteilungen', 'bewertung')} value={record.fields.bewertung} format="pill" />
        <RecordField label={fieldLabel('beurteilungen', 'staerken')} value={record.fields.staerken} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('beurteilungen', 'entwicklungsfelder')} value={record.fields.entwicklungsfelder} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('beurteilungen', 'vertrauliche_notiz')} value={record.fields.vertrauliche_notiz} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('beurteilungen', 'mitarbeiter')}
          name={mitarbeiterTarget ? (displayNameOf('mitarbeiter', mitarbeiterTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[mitarbeiterTarget?.fields.email, mitarbeiterTarget?.fields.telefon].filter(Boolean).join(' · ') || undefined}
          onClick={mitarbeiterTarget && onOpenMitarbeiter ? () => onOpenMitarbeiter!(mitarbeiterTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BEURTEILUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('beurteilungen')} />
    </>
  );
}
