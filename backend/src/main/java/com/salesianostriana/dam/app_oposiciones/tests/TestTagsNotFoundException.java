package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;

public class TestTagsNotFoundException extends RuntimeException {
    public TestTagsNotFoundException(List<Long> ids) {
        super("No existen las etiquetas: " + ids + ".");
    }
}
