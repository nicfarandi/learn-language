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

/** One practice question of any kind. `onChange` reports the answer as it stands; match answers itself. */
export function ExerciseView({ exercise, locked, onChange, onAnswer, onSubmit }: {
  exercise: Exercise; locked: boolean; onChange: (v: Verdict | null) => void;
  onAnswer: (v: Verdict, missed?: string[]) => void; onSubmit: () => void;
}) {
  switch (exercise.kind) {
    case 'pick':
    case 'listen':
    case 'gap':
      return <ChoiceExercise exercise={exercise} locked={locked} onChange={onChange} />;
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
