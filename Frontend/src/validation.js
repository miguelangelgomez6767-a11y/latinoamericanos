const PERSON_NAME_PATTERN = /^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u;

export function isValidPersonName(value) {
  return (
    typeof value === "string" &&
    PERSON_NAME_PATTERN.test(value.normalize("NFC").trim())
  );
}
