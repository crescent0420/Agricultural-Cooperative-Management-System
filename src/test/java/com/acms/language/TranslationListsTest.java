package com.acms.language;

import static org.assertj.core.api.Assertions.assertThat;

import com.acms.common.Messages;
import com.acms.enums.FarmerStatus;
import com.acms.enums.PaymentStatus;
import com.acms.enums.ResultStatus;
import com.acms.security.Permission;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** Unit tests: no sentence the backend says to people may be missing from the French or the Kinyarwanda list. */
class TranslationListsTest {

    private static final Path SOURCES = Path.of("src/main/java/com/acms");
    private static final Pattern STRING = Pattern.compile("\"((?:[^\"\\\\\\n]|\\\\.)+)\"");
    private static final Pattern VALIDATION = Pattern.compile("message = " + STRING.pattern());
    private static final Pattern HOLE = Pattern.compile("\\{\\d+}");

    /** Only for the log: the user gets "Authentication is required..." instead. */
    private static final Set<String> NOT_FOR_USERS = Set.of("Invalid access token.");

    @ParameterizedTest
    @ValueSource(strings = {"fr", "rw"})
    @DisplayName("Every sentence in the code has a translation, with the same values in it")
    void nothingIsMissing(String language) throws IOException {
        Map<String, String> list = list(language);
        Set<String> sentences = sentencesInTheCode();
        assertThat(sentences).hasSizeGreaterThan(250);
        assertThat(sentences.stream().filter(sentence -> !list.containsKey(sentence))).isEmpty();
        list.forEach((english, translation) -> {
            assertThat(translation).as(english).isNotBlank();
            assertThat(holes(translation)).as(english).isEqualTo(holes(english));
        });
    }

    @Test
    @DisplayName("Both lists hold the same sentences, and none that the code no longer uses")
    void nothingIsLeftOver() throws IOException {
        Set<String> french = list("fr").keySet();
        assertThat(list("rw").keySet()).isEqualTo(french);

        String code = String.join("\n", sources());
        assertThat(french).allMatch(sentence -> code.contains('"' + sentence + '"')
                // BaseService.notFound() adds the rest of the sentence itself, and statuses are enum names.
                || code.contains('"' + sentence.replace(" with id {0} was not found.", "") + '"')
                || code.contains(sentence + ",") || code.contains(sentence + ";") || code.contains(sentence + "\n"));
    }

    @Test
    @DisplayName("A value that is a status is translated too; an unknown language or sentence stays English")
    void valuesAndFallback() {
        String sentence = "Only Active farmers may enrol; this farmer is {0}.";
        assertThat(Messages.sayIn("fr", sentence, FarmerStatus.SUSPENDED)).endsWith("cet agriculteur est suspendu.");
        assertThat(Messages.sayIn("rw", sentence, FarmerStatus.SUSPENDED)).endsWith("yahagaritswe by'agateganyo.");
        assertThat(Messages.sayIn("de", sentence, FarmerStatus.SUSPENDED)).endsWith("this farmer is SUSPENDED.");
        assertThat(Messages.sayIn("fr", "Not in the list: {0}.", 7)).isEqualTo("Not in the list: 7.");
    }

    private static Set<String> sentencesInTheCode() throws IOException {
        Set<String> sentences = new TreeSet<>();
        for (Permission permission : Permission.values()) {
            sentences.addAll(List.of(permission.group(), permission.description()));
        }
        for (Enum<?>[] statuses : List.of(FarmerStatus.values(), PaymentStatus.values(), ResultStatus.values())) {
            Stream.of(statuses).map(Enum::name).forEach(sentences::add);
        }
        for (String source : sources()) {
            VALIDATION.matcher(source).results().map(found -> found.group(1)).forEach(sentences::add);
            // Anything else that reads like a sentence. {} is a log message; description = "..." is Swagger.
            Matcher string = STRING.matcher(source.replaceAll("(log\\.\\w+|@\\w+)\\((?:[^()]|\\([^()]*\\))*\\)", ""));
            while (string.find()) {
                String text = string.group(1);
                if (text.matches("\\p{Lu}.* .*[.:,]") && !NOT_FOR_USERS.contains(text)) {
                    sentences.add(text);
                }
            }
        }
        return sentences;
    }

    /** The files whose texts reach the users, without comments and with the pieces of a long sentence ("..." + "...") joined. */
    private static List<String> sources() throws IOException {
        try (Stream<Path> files = Files.walk(SOURCES)) {
            return files.filter(file -> file.toString().endsWith(".java"))
                    .filter(file -> !file.toString().contains("config"))
                    .map(TranslationListsTest::read)
                    .map(source -> source.replaceAll("(?m)^\\s*(/?\\*|//).*$", ""))
                    .map(source -> source.replaceAll("\"\\s*\\+\\s*\"", ""))
                    .toList();
        }
    }

    private static String read(Path file) {
        try {
            return Files.readString(file);
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
    }

    private static List<String> holes(String text) {
        return HOLE.matcher(text).results().map(found -> found.group()).sorted().toList();
    }

    private static Map<String, String> list(String language) throws IOException {
        try (InputStream file = Messages.class.getResourceAsStream("/i18n/" + language + ".json")) {
            return JsonMapper.shared().readValue(file, new TypeReference<Map<String, String>>() { });
        }
    }
}
