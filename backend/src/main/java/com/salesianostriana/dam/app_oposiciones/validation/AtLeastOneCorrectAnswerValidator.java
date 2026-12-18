package com.salesianostriana.dam.app_oposiciones.validation;

import com.salesianostriana.dam.app_oposiciones.dto.SaveAnswerRequestDto;
import com.salesianostriana.dam.app_oposiciones.dto.SaveQuestionRequestDto;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class AtLeastOneCorrectAnswerValidator
        implements ConstraintValidator<AtLeastOneCorrectAnswer, SaveQuestionRequestDto> {
    @Override
    public boolean isValid(SaveQuestionRequestDto value, ConstraintValidatorContext context) {
        return value == null
                || value.respuestas() != null && value.respuestas().stream()
                        .filter(java.util.Objects::nonNull)
                        .anyMatch(SaveAnswerRequestDto::esCorrecta);
    }
}
