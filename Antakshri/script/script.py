import json

input_file = "words_alpha.txt"
output_file = "words.json"

with open(input_file, "r", encoding="utf-8") as f:
    words = f.read().splitlines()

with open(output_file, "w", encoding="utf-8") as f:
    for word in words:
        json.dump({"word": word}, f)
        f.write("\n")  

print(f"✅ Conversion complete! Saved as {output_file}")
