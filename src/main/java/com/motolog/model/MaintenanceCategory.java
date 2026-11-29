package com.motolog.model;

/**
 * Bakım kategorileri. Veritabanında enum adı, arayüzde Türkçe etiket kullanılır.
 */
public enum MaintenanceCategory {
    OIL("Yağ değişimi"),
    FILTER("Filtre"),
    CHAIN("Zincir"),
    SPROCKET("Dişli"),
    BRAKE("Fren"),
    TIRE("Lastik"),
    GENERAL_SERVICE("Genel servis");

    private final String label;

    MaintenanceCategory(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
