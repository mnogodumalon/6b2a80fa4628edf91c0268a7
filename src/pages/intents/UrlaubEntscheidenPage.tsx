/**
 * Urlaub entscheiden — 3-Schritt-Wizard für die Chefin.
 * Steps: 1) Offenen Antrag wählen → 2) Antwort schreiben → 3) Genehmigen oder ablehnen.
 * Reads: urlaubsantraege (offene Anträge, mitarbeiter, von, bis, grund, status). Writes: urlaubsantraege (status, antwort_chefin).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldLookup, formatRange } from '@/lib/journey';
import { useUrlaubEntscheidenFlow } from '@/lib/journey/flows/UrlaubEntscheiden';
import { tx } from '@/i18n';

export default function UrlaubEntscheidenPage() {
  const [step, setStep] = useState(1);
  const flow = useUrlaubEntscheidenFlow({
    steps: { urlaubsantraege: 1, antwort_chefin: 2 },
    items: {
      urlaubsantraege: (r, ctx) => {
        const grund = fieldText(r, 'grund');
        const zeitraum = formatRange(fieldDate(r, 'von'), fieldDate(r, 'bis'), 'days');
        return {
          id: r.id,
          title: ctx.ref('mitarbeiter') ?? tx('Ohne Mitarbeiter'),
          subtitle: grund ? `${zeitraum} · ${grund}` : zeitraum,
        };
      },
    },
    where: {
      urlaubsantraege: r => {
        const key = fieldLookup(r, 'status')?.key;
        return !key || key === 'beantragt';
      },
    },
  });

  const form = flow.forms.urlaubsantraege;

  return (
    <IntentWizardShell
      title={tx('Urlaub entscheiden')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{ description: tx('Einen offenen Urlaubsantrag genehmigen oder ablehnen.'), needs: [tx('Ein offener Antrag')] }}
    >
      <WizardStep label={tx('Antrag')} description={tx('Welchen offenen Antrag möchtest du beantworten?')}>
        <EntitySelectStep
          {...flow.picks.urlaubsantraege.select}
          {...flow.pick('urlaubsantraege')}
          searchPlaceholder={tx('Antrag suchen …')}
          emptyText={tx('Es gibt keine offenen Urlaubsanträge.')}
        />
      </WizardStep>
      <WizardStep label={tx('Antwort')} description={tx('Schreibe eine kurze Antwort an den Mitarbeiter.')} needs={['urlaubsantraege']}>
        <div className="space-y-4">
          <Bound form={form} name="antwort_chefin" rows={4} />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Entscheiden')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Entscheiden')} description={tx('Prüfe deine Antwort und entscheide.')} needs={['urlaubsantraege']}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Der Mitarbeiter sieht deine Entscheidung und deine Antwort am Antrag.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Nächsten Antrag entscheiden'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Urlaub beantragen'), href: '#/intents/urlaub-beantragen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
