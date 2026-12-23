"""Compare les lexiques importés aux voix locales sans modifier le dépôt."""
import csv
from collections import Counter
from pathlib import Path


def audit(folder, filename):
    source = Path("src/lib/games/musee-vocabulaire/data") / filename
    voices = Path("static/audio") / folder
    if not voices.is_dir():
        raise FileNotFoundError(voices)
    with source.open(encoding="utf-8-sig", newline="") as stream:
        counts = Counter((row["id"] or "").strip() for row in csv.DictReader(stream))
    blanks = counts.pop("", 0)
    duplicates = {key for key, count in counts.items() if count > 1}
    expected = {key + "-piper.wav" for key in counts}
    actual = {p.name for p in voices.glob("*.wav") if p.is_file()}
    print(folder, len(expected & actual), "concordances,", blanks, "ID vides")
    for label, items in [("ID répétés", duplicates), ("Manquants", expected - actual),
                         ("Hors lexique", actual - expected)]:
        print(label, len(items), *sorted(items))


if __name__ == "__main__":
    audit("musee-vocabulaire", "lexique.csv")
    audit("english-lab", "english-lab.csv")
