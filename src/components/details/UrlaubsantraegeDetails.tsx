import type { Urlaubsantraege, Mitarbeiter } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface UrlaubsantraegeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Urlaubsantraege;
  /** N:1-Ziel „Mitarbeiter": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  mitarbeiterList: Mitarbeiter[];
  /** Klick auf die Mitarbeiter-Relation → overlay.push auf dessen Detail. */
  onOpenMitarbeiter?: (record: Mitarbeiter) => void;
}

export function UrlaubsantraegeDetails({
  record,
  mitarbeiterList,
  onOpenMitarbeiter,
}: UrlaubsantraegeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const mitarbeiterTarget = mitarbeiterList.find(r => r.record_id === extractRecordId(record.fields.mitarbeiter));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('urlaubsantraege', 'von')} value={record.fields.von} format="date" />
        <RecordField label={fieldLabel('urlaubsantraege', 'bis')} value={record.fields.bis} format="date" />
        <RecordField label={fieldLabel('urlaubsantraege', 'grund')} value={record.fields.grund} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('urlaubsantraege', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('urlaubsantraege', 'antwort_chefin')} value={record.fields.antwort_chefin} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('urlaubsantraege', 'mitarbeiter')}
          name={mitarbeiterTarget ? (displayNameOf('mitarbeiter', mitarbeiterTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[mitarbeiterTarget?.fields.email, mitarbeiterTarget?.fields.telefon].filter(Boolean).join(' · ') || undefined}
          onClick={mitarbeiterTarget && onOpenMitarbeiter ? () => onOpenMitarbeiter!(mitarbeiterTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.URLAUBSANTRAEGE} recordId={record.record_id} readOnly={!perms.canWrite('urlaubsantraege')} />
    </>
  );
}
