package com.urlshortener.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class QrCodeServiceTest {

    @Test
    void generatesValidPngHeaderBytes() {
        QrCodeService service = new QrCodeService(null, null, null, null);
        byte[] png = service.generatePngBytes("http://localhost:8080/aB92xK", 250, "#172033", "#FFFFFF");

        assertThat(png).isNotEmpty();
        // PNG magic header: 89 50 4E 47
        assertThat(png[0]).isEqualTo((byte) 0x89);
        assertThat(png[1]).isEqualTo((byte) 0x50);
        assertThat(png[2]).isEqualTo((byte) 0x4E);
        assertThat(png[3]).isEqualTo((byte) 0x47);
    }
}
