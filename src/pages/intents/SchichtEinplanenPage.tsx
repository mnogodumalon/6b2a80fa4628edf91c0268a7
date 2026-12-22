/**
 * Schicht einplanen — 5-Schritt-Wizard für den Schichtleiter.
 * Steps: 1) Mitarbeiter auswählen → 2) Datum, Beginn und Ende → 3) Bereich wählen → 4) Bemerkung → 5) Prüfen & speichern.
 * Reads: mitarbeiter (Auswahl), schichten (Prüfung auf Doppelbelegung am selben Tag). Writes: schichten (status = geplant).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useRef, useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldDate, fieldRef, refFilter } from '@/lib/journey';
import { useSchichtEinplanenFlow } from '@/lib/journey/flows/SchichtEinplanen';
import type { SchichtEinplanenFlow } from '@/lib/journey/flows/SchichtEinplanen';
import { tx } from '@/i18n';

export default function SchichtEinplanenPage() {
  const [step, setStep] = useState(1);
  const flowRef = useRef<SchichtEinplanenFlow | null>(null);

  const flow = useSchichtEinplanenFlow({
    steps: { mitarbeiter: 1, datum: 2, beginn: 2, ende: 2, bereich: 3, bemerkung: 4 },
    items: {
      mitarbeiter: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldLookup(r, 'position')?.label ?? '',
      }),
    },
    // Keine Doppelbelegung: pro Mitarbeiter höchstens eine aktive Schicht am selben Tag.
    check: async ctx => {
      const f = flowRef.current?.forms.schichten;
      const mitarbeiterId = f?.get('mitarbeiter');
      const datum = f?.get('datum');
      if (typeof mitarbeiterId !== 'string' || typeof datum !== 'string' || !mitarbeiterId || !datum) return null;
      const vorhandene = await ctx.port.list('schichten', { filter: refFilter('mitarbeiter', mitarbeiterId) });
      const belegt = vorhandene.some(s => {
        const status = fieldLookup(s, 'status')?.key;
        return fieldRef(s, 'mitarbeiter') === mitarbeiterId
          && fieldDate(s, 'datum') === datum
          && status !== 'ausgefallen' && status !== 'getauscht';
      });
      return belegt ? tx('Dieser Mitarbeiter hat an diesem Tag schon eine Schicht.') : null;
    },
  });
  flowRef.current = flow;

  const mitarbeiterId = flow.forms.schichten.get('mitarbeiter');
  const hatMitarbeiter = typeof mitarbeiterId === 'string' && mitarbeiterId !== '';

  return (
    <IntentWizardShell
      title={tx('Schicht einplanen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Plane eine Schicht für einen Mitarbeiter ein — ohne Doppelbelegung am selben Tag.'),
        needs: [tx('Mitarbeiter'), tx('Datum und Uhrzeit'), tx('Bereich')],
      }}
    >
      <WizardStep label={tx('Mitarbeiter')} description={tx('Wer soll die Schicht übernehmen?')}>
        <EntitySelectStep
          {...flow.picks.mitarbeiter.select}
          {...flow.pick('mitarbeiter')}
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Zeit')} description={tx('Wann findet die Schicht statt?')} needs={['mitarbeiter']}>
        <div className="space-y-4">
          <Bound form={flow.forms.schichten} name="datum" />
          <Bound form={flow.forms.schichten} name="beginn" placeholder="08:00" hint={tx('Uhrzeit, z. B. 08:00')} />
          <Bound form={flow.forms.schichten} name="ende" placeholder="16:00" hint={tx('Uhrzeit, z. B. 16:00')} />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Bereich')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Bereich')} description={tx('In welchem Bereich arbeitet der Mitarbeiter?')} needs={['mitarbeiter']}>
        <div className="space-y-4">
          <Bound form={flow.forms.schichten} name="bereich" />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Bemerkung')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Bemerkung')} description={tx('Gibt es etwas, das der Mitarbeiter wissen sollte?')} needs={['mitarbeiter']}>
        <div className="space-y-4">
          <Bound form={flow.forms.schichten} name="bemerkung" rows={3} hint={tx('Kannst du auch leer lassen.')} />
          <StepNav
            onBack={() => setStep(3)}
            onNext={() => flow.validateStep(4)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Stimmt alles? Dann speicherst du die Schicht.')}>
        {!flow.submit.done && hatMitarbeiter && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'status', label: tx('Status'), value: tx('Geplant') }]}
            whatHappensNext={tx('Die Schicht steht danach im Dienstplan, der Mitarbeiter ist für diesen Tag eingeplant.')}
          />
        )}
        {!flow.submit.done && !hatMitarbeiter && (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Die Schicht ist als „geplant“ gespeichert.')}
          next={[
            { label: tx('Weitere Schicht einplanen'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Urlaub beantragen'), href: '#/intents/urlaub-beantragen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
