import React from 'react';
import type { AnswerOption as AnswerOptionType } from '../../types/quiz';

interface Props {
  option: AnswerOptionType;
  isMultipleChoice: boolean;
  isSelected: boolean;
  onSelect: (optionId: number) => void;
}

// The whole row is a label, so clicking the text also selects the option
// and screen readers read the text as the name of the input.
export const AnswerOption: React.FC<Props> = ({ option, isMultipleChoice, isSelected, onSelect }) => {
  return (
    <label className={`answer-option ${isSelected ? 'selected' : ''}`}>
      <input
        type={isMultipleChoice ? 'checkbox' : 'radio'}
        checked={isSelected}
        onChange={() => onSelect(option.id)}
      />

      <span>{option.text}</span>

      {option.imageUrl && (
        <div className="answer-image-wrapper">
          <img
            className="answer-image"
            src={option.imageUrl}
            alt={option.text || 'Answer option'}
          />
        </div>
      )}
    </label>
  );
};