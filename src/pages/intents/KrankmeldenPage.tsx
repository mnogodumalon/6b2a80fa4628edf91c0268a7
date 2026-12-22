/**
 * Krankmelden — 5-Schritt-Wizard: Mitarbeiter meldet sich selbst krank.
 * Steps: 1) Mitarbeiter auswählen → 2) Ab wann / voraussichtlich bis → 3) Bescheinigung hochladen
 *        → 4) Bemerkung → 5) Prüfen & absenden.
 * Reads: mitarbeiter. Writes: krankmeldungen (über useKrankmeldenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText } from '@/lib/journey';
import { useKrankmeldenFlow } from '@/lib/journey/flows/Krankmelden';
import { tx } from '@/i18n';

export default function KrankmeldenPage() {
  const [step, setStep] = useState(1);
  const flow = useKrankmeldenFlow({
    steps: { mitarbeiter: 1, von: 2, voraussichtlich_bis: 2, bescheinigung: 3, bemerkung: 4 },
    items: {
      mitarbeiter: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldText(r, 'position'),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Krankmelden')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Melde dich krank, optional mit Bescheinigung.'),
        needs: [tx('Dein Name'), tx('Erster Krankheitstag'), tx('Bescheinigung (falls vorhanden)')],
      }}
    >
      <WizardStep label={tx('Mitarbeiter')} description={tx('Wähle deinen Namen aus der Liste.')}>
        <EntitySelectStep
          {...flow.picks.mitarbeiter.select}
          {...flow.pick('mitarbeiter')}
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Zeitraum')}
        description={tx('Ab wann bist du krank und bis wann voraussichtlich?')}
        needs={['mitarbeiter']}
      >
        <div className="space-y-4">
          <Bound form={flow.forms.krankmeldungen} name="von" />
          <Bound form={flow.forms.krankmeldungen} name="voraussichtlich_bis" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Bescheinigung')}
          />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Bescheinigung')}
        description={tx('Lade die ärztliche Bescheinigung hoch, falls du schon eine hast.')}
      >
        <div className="space-y-4">
          <Bound
            form={flow.forms.krankmeldungen}
            name="bescheinigung"
            hint={tx('Du kannst sie auch später nachreichen.')}
          />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Bemerkung')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Bemerkung')} description={tx('Gibt es etwas, das die Chefin wissen sollte?')}>
        <div className="space-y-4">
          <Bound form={flow.forms.krankmeldungen} name="bemerkung" rows={4} />
          <StepNav
            onBack={() => setStep(3)}
            onNext={() => flow.validateStep(4)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Absenden')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Deine Krankmeldung ist sofort für die Chefin sichtbar.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          title={tx('Krankmeldung abgesendet')}
          whatHappensNext={tx('Gute Besserung! Die Schichtplanung kann jetzt darauf reagieren.')}
          next={[
            { label: tx('Urlaub beantragen'), href: '#/intents/urlaub-beantragen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
