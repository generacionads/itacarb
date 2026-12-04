import { CalculadoraPropuestas } from "./CalculadoraPropuestas";
import { ChecklistAlertas } from "./ChecklistAlertas";
import { CriteriosAcordeon } from "./CriteriosAcordeon";
import { QuizModelo } from "./QuizModelo";

/**
 * Interactivos que se pueden insertar en un post de WordPress con un párrafo
 * que contenga solo el marcador `[[interactivo:<nombre>]]`.
 */
const REGISTRY: Record<string, React.ComponentType> = {
  "quiz-modelo": QuizModelo,
  "criterios-acordeon": CriteriosAcordeon,
  "checklist-alertas": ChecklistAlertas,
  "calculadora-propuestas": CalculadoraPropuestas,
};

export function Interactive({ name }: { name: string }) {
  const Component = REGISTRY[name];
  return Component ? <Component /> : null;
}
