package com.salesianostriana.dam.app_oposiciones.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = AtLeastOneCorrectAnswerValidator.class)
@Documented
public @interface AtLeastOneCorrectAnswer {
    String message() default "Debe haber al menos una respuesta correcta";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
