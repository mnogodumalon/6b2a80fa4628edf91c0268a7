import type { Mitarbeiter, Schichten, Urlaubsantraege, Krankmeldungen, Beurteilungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface MitarbeiterDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Mitarbeiter;
  /** 1:N „Schichten" (mitarbeiter): VOLLE Liste — der Block filtert auf diesen Record. */
  schichtenList: Schichten[];
  /** Zeilen-Klick → overlay.push auf das Schichten-Detail (nie der Edit-Dialog). */
  onOpenSchichten: (record: Schichten) => void;
  /** Kontextuelles „+": öffnet den Schichten-Dialog mit diesem Record vorgesetzt. */
  onAddSchichten?: () => void;
  /** 1:N „Urlaubsanträge" (mitarbeiter): VOLLE Liste — der Block filtert auf diesen Record. */
  urlaubsantraegeList: Urlaubsantraege[];
  /** Zeilen-Klick → overlay.push auf das Urlaubsantraege-Detail (nie der Edit-Dialog). */
  onOpenUrlaubsantraege: (record: Urlaubsantraege) => void;
  /** Kontextuelles „+": öffnet den Urlaubsantraege-Dialog mit diesem Record vorgesetzt. */
  onAddUrlaubsantraege?: () => void;
  /** 1:N „Krankmeldungen" (mitarbeiter): VOLLE Liste — der Block filtert auf diesen Record. */
  krankmeldungenList: Krankmeldungen[];
  /** Zeilen-Klick → overlay.push auf das Krankmeldungen-Detail (nie der Edit-Dialog). */
  onOpenKrankmeldungen: (record: Krankmeldungen) => void;
  /** Kontextuelles „+": öffnet den Krankmeldungen-Dialog mit diesem Record vorgesetzt. */
  onAddKrankmeldungen?: () => void;
  /** 1:N „Beurteilungen" (mitarbeiter): VOLLE Liste — der Block filtert auf diesen Record. */
  beurteilungenList: Beurteilungen[];
  /** Zeilen-Klick → overlay.push auf das Beurteilungen-Detail (nie der Edit-Dialog). */
  onOpenBeurteilungen: (record: Beurteilungen) => void;
  /** Kontextuelles „+": öffnet den Beurteilungen-Dialog mit diesem Record vorgesetzt. */
  onAddBeurteilungen?: () => void;
}

export function MitarbeiterDetails({
  record,
  schichtenList,
  onOpenSchichten,
  onAddSchichten,
  urlaubsantraegeList,
  onOpenUrlaubsantraege,
  onAddUrlaubsantraege,
  krankmeldungenList,
  onOpenKrankmeldungen,
  onAddKrankmeldungen,
  beurteilungenList,
  onOpenBeurteilungen,
  onAddBeurteilungen,
}: MitarbeiterDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('mitarbeiter', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('mitarbeiter', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('mitarbeiter', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('mitarbeiter', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('mitarbeiter', 'position')} value={record.fields.position} format="pill" />
        <RecordField label={fieldLabel('mitarbeiter', 'beschaeftigungsart')} value={record.fields.beschaeftigungsart} format="pill" />
        <RecordField label={fieldLabel('mitarbeiter', 'eintrittsdatum')} value={record.fields.eintrittsdatum} format="date" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('schichten')}
        items={schichtenList.filter(r => extractRecordId(r.fields.mitarbeiter) === record.record_id)}
        map={r => ({ name: displayNameOf('schichten', r.fields as Record<string, unknown>) || appLabel('schichten'), meta: displayPart(r.fields.datum) })}
        onOpen={onOpenSchichten}
        onAdd={onAddSchichten}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('urlaubsantraege')}
        items={urlaubsantraegeList.filter(r => extractRecordId(r.fields.mitarbeiter) === record.record_id)}
        map={r => ({ name: displayNameOf('urlaubsantraege', r.fields as Record<string, unknown>) || appLabel('urlaubsantraege'), meta: displayPart(r.fields.von) })}
        onOpen={onOpenUrlaubsantraege}
        onAdd={onAddUrlaubsantraege}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('krankmeldungen')}
        items={krankmeldungenList.filter(r => extractRecordId(r.fields.mitarbeiter) === record.record_id)}
        map={r => ({ name: displayNameOf('krankmeldungen', r.fields as Record<string, unknown>) || appLabel('krankmeldungen'), meta: displayPart(r.fields.von) })}
        onOpen={onOpenKrankmeldungen}
        onAdd={onAddKrankmeldungen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('beurteilungen')}
        items={beurteilungenList.filter(r => extractRecordId(r.fields.mitarbeiter) === record.record_id)}
        map={r => ({ name: displayNameOf('beurteilungen', r.fields as Record<string, unknown>) || appLabel('beurteilungen'), meta: displayPart(r.fields.datum) })}
        onOpen={onOpenBeurteilungen}
        onAdd={onAddBeurteilungen}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.MITARBEITER} recordId={record.record_id} readOnly={!perms.canWrite('mitarbeiter')} />
    </>
  );
}
