package com.motolog.model;

/**
 * Desteklenen motosiklet markaları. Arayüzdeki tema seçimi bu değerlere göre yapılır.
 * Marka adları yalnızca tanımlama amaçlıdır.
 */
public enum Brand {
    KTM("KTM"),
    YAMAHA("Yamaha"),
    HONDA("Honda"),
    KAWASAKI("Kawasaki"),
    DUCATI("Ducati"),
    BMW_MOTORRAD("BMW Motorrad"),
    SUZUKI("Suzuki"),
    HUSQVARNA("Husqvarna"),
    TRIUMPH("Triumph"),
    OTHER("Diğer");

    private final String label;

    Brand(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
