import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#/components/primitive/accordion/accordion";

/*===== Types =====*/

export type FaqEntry = {
  id: string;
  question: string;
  answer: string;
};

/*===== Questions =====*/

/** The questions visitors ask an office most, each opening to its answer. */
export function Questions({ entries }: { entries: FaqEntry[] }) {
  return (
    <Accordion className="max-w-3xl">
      {entries.map((entry) => (
        <AccordionItem key={entry.id} value={entry.id}>
          <AccordionTrigger>{entry.question}</AccordionTrigger>
          <AccordionContent>
            <p>{entry.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
