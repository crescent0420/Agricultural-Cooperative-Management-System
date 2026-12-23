package com.acms.common;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Map;
import org.springframework.context.i18n.LocaleContextHolder;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * What the backend says to people, in English, French or Kinyarwanda. The English sentence itself is the key into
 * i18n/fr.json and i18n/rw.json, as in the web app; a sentence without a translation stays English.
 * The values are written {0}, {1}... The language is the Accept-Language header of the request.
 * Logs, the audit log and Swagger stay in English: they are for the people who run the system.
 */
public final class Messages {

    private static final Map<String, Map<String, String>> LISTS = Map.of("fr", read("fr"), "rw", read("rw"));

    /** A value that is itself a sentence to translate. */
    public record Text(String text) {
    }

    private Messages() {
    }

    /** The sentence in the language of the current request. */
    public static String say(String text, Object... values) {
        return sayIn(currentLanguage(), text, values);
    }

    /** The sentence in a given language, for work outside the request, such as an email sent in the background. */
    public static String sayIn(String language, String text, Object... values) {
        Map<String, String> list = LISTS.getOrDefault(language, Map.of());
        String sentence = list.getOrDefault(text, text);
        for (int i = 0; i < values.length; i++) {
            sentence = sentence.replace("{" + i + "}", value(list, values[i]));
        }
        return sentence;
    }

    /** "en", "fr" or "rw"; any other language gets English. */
    public static String currentLanguage() {
        String language = LocaleContextHolder.getLocale().getLanguage();
        return LISTS.containsKey(language) ? language : "en";
    }

    private static String value(Map<String, String> list, Object value) {
        if (value instanceof Text(String text)) {
            return list.getOrDefault(text, text);
        }
        // A status such as SUSPENDED is a word people read, so it is translated too.
        return value instanceof Enum<?> status ? list.getOrDefault(status.name(), status.name()) : String.valueOf(value);
    }

    private static Map<String, String> read(String language) {
        try (InputStream file = Messages.class.getResourceAsStream("/i18n/" + language + ".json")) {
            return JsonMapper.shared().readValue(file, new TypeReference<Map<String, String>>() { });
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
    }
}
