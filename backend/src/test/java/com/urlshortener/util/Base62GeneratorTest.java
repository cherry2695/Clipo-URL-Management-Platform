package com.urlshortener.util;

import org.junit.jupiter.api.Test;

import java.util.HashSet;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class Base62GeneratorTest {

    private final Base62Generator generator = new Base62Generator();

    @Test
    void generatesAlphanumericBase62CodesOfRequestedLength() {
        String code = generator.generateCode(7);
        assertThat(code).hasSize(7);
        assertThat(code).matches("^[0-9A-Za-z]{7}$");
    }

    @Test
    void generatesDistinctCodesAcrossBatch() {
        Set<String> codes = new HashSet<>();
        for (int i = 0; i < 500; i++) {
            codes.add(generator.generateCode());
        }
        assertThat(codes).hasSize(500);
    }
}
