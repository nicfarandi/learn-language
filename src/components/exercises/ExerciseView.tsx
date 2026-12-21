import type { Exercise } from '../../utils/exercises';
import type { Verdict } from '../../utils/text';
import { BuildExercise } from './BuildExercise';
import { ChoiceExercise } from './ChoiceExercise';
import { MatchExercise } from './MatchExercise';
import { OrderExercise } from './OrderExercise';
import { PairExercise } from './PairExercise';
import { PictureExercise } from './PictureExercise';
import { SentenceExercise } from './SentenceExercise';
import { TypeExercise } from './TypeExercise';

/**
 * One practice question of any kind. `onChange` reports the answer as it stands (with the option or text, for
 * the choice questions); match answers itself. `struck`: options already tried on a second try.
 */
export function ExerciseView({ exercise, locked, onChange, onAnswer, onSubmit, struck }: {
  exercise: Exercise; locked: boolean; onChange: (v: Verdict | null, value?: string) => void;
  onAnswer: (v: Verdict, missed?: string[]) => void; onSubmit: () => void; struck?: readonly string[];
}) {
  switch (exercise.kind) {
    case 'pick':
    case 'listen':
    case 'gap':
    case 'question':
      return <ChoiceExercise exercise={exercise} locked={locked} onChange={onChange} onSubmit={onSubmit} struck={struck} />;
    case 'match':
      return <MatchExercise exercise={exercise} locked={locked} onAnswer={onAnswer} />;
    case 'build':
      return <BuildExercise exercise={exercise} locked={locked} onChange={onChange} />;
    case 'type':
      return <TypeExercise exercise={exercise} locked={locked} onChange={onChange} onSubmit={onSubmit} />;
    case 'picture':
      return <PictureExercise exercise={exercise} locked={locked} onChange={onChange} onSubmit={onSubmit} />;
    case 'write':
    case 'dictation':
      return <SentenceExercise exercise={exercise} locked={locked} onChange={onChange} onSubmit={onSubmit} />;
    case 'order':
      return <OrderExercise exercise={exercise} locked={locked} onChange={onChange} />;
    case 'pair':
      return <PairExercise exercise={exercise} locked={locked} onChange={onChange} />;
  }
}
