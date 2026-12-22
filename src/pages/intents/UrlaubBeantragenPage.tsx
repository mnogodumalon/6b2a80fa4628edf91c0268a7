/**
 * Urlaub beantragen — 4-Schritt-Wizard.
 * Steps: 1) Mitarbeiter auswählen → 2) Von und Bis eintragen → 3) Grund angeben → 4) Antrag absenden.
 * Reads: mitarbeiter, urlaubsantraege (Überschneidungs-Check). Writes: urlaubsantraege (Status „beantragt“).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useRef, useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldLookup, fieldLookups, refFilter } from '@/lib/journey';
import { useUrlaubBeantragenFlow } from '@/lib/journey/flows/UrlaubBeantragen';
import { tx } from '@/i18n';

export default function UrlaubBeantragenPage() {
  const [step, setStep] = useState(1);
  const formRef = useRef<{ get: (key: string) => unknown } | null>(null);

  const flow = useUrlaubBeantragenFlow({
    steps: { mitarbeiter: 1, von: 2, bis: 2, grund: 3 },
    items: {
      mitarbeiter: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldLookup(r, 'position')?.label ?? fieldLookups(r, 'position')[0]?.label,
      }),
    },
    check: async ({ port }) => {
      const form = formRef.current;
      const mitarbeiterId = form?.get('mitarbeiter');
      const von = form?.get('von');
      const bis = form?.get('bis');
      if (typeof mitarbeiterId !== 'string' || typeof von !== 'string' || typeof bis !== 'string') return null;
      const existing = await port.list('urlaubsantraege', { filter: refFilter('mitarbeiter', mitarbeiterId) });
      const overlap = existing.some(r => {
        if (fieldLookup(r, 'status')?.key === 'abgelehnt') return false;
        const v = fieldDate(r, 'von');
        const b = fieldDate(r, 'bis');
        if (!v || !b) return false;
        return v <= bis && b >= von;
      });
      return overlap ? tx('Für diesen Zeitraum gibt es schon einen Urlaubsantrag.') : null;
    },
  });
  formRef.current = flow.forms.urlaubsantraege;

  const form = flow.forms.urlaubsantraege;

  return (
    <IntentWizardShell
      title={tx('Urlaub beantragen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Stelle deinen Urlaubsantrag selbst — er geht zur Entscheidung an die Chefin.'),
        needs: [tx('Dein Name'), tx('Erster und letzter Urlaubstag')],
      }}
    >
      <WizardStep label={tx('Mitarbeiter')} description={tx('Wer möchte Urlaub nehmen?')}>
        <EntitySelectStep
          {...flow.picks.mitarbeiter.select}
          {...flow.pick('mitarbeiter')}
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Zeitraum')} description={tx('Erster und letzter Urlaubstag eintragen.')} needs={['mitarbeiter']}>
        <div className="space-y-4">
          <Bound form={form} name="von" />
          <Bound form={form} name="bis" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => {
              const ok = form.validate(['von', 'bis']);
              if (ok !== true) return ok;
              const von = form.get('von');
              const bis = form.get('bis');
              if (typeof von === 'string' && typeof bis === 'string' && bis < von) {
                return tx('Der letzte Urlaubstag liegt vor dem ersten.');
              }
              return true;
            }}
            nextStepLabel={tx('Grund')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Grund')} description={tx('Kurz sagen, wofür du den Urlaub brauchst.')} needs={['von', 'bis']}>
        <div className="space-y-4">
          <Bound form={form} name="grund" rows={4} />
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Absenden')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'status', label: tx('Status'), value: tx('Beantragt') }]}
            whatHappensNext={tx('Dein Antrag geht als „beantragt“ zur Chefin. Sie antwortet dir mit Genehmigung oder Ablehnung.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Die Chefin entscheidet über deinen Antrag.')}
          next={[
            { label: tx('Urlaub entscheiden'), href: '#/intents/urlaub-entscheiden' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
