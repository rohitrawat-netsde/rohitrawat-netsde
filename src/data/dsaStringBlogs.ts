import type { BlogPost } from './blogsPortal';

export const DSA_STRING_BLOGS: BlogPost[] = [
  {
    id: 'dsa-str-16',
    title: '16. [String] Count Vowels, Consonants, Digits & Spaces Without Helpers',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Lookup loop `O(10n)` -> Direct 10-case check -> Optimal ASCII normalization single pass `O(n), O(1)`.',
    theoryDefinition:
      'Classifying characters manually checks ASCII bounds: A–Z (65–90), a–z (97–122), 0–9 (48–57), and space (32) in O(n) time and O(1) space.',
    hinglishContent:
      'Brute me vowel array loop lagate hain; Intermediate me explicit `if/else` uppercase+lowercase checks; Optimal me ASCII `+32` normalize karke single clean pass!',
    englishInterview:
      'In an interview, explain: "Normalizing ASCII uppercase letters by +32 reduces vowel checks from 10 comparisons to 5 and classifies every character in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Vowel Scan -> Separate Ranges -> Normalized Single Pass`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n * 10) · Space: O(1)',
        explanation:
          'Brute Force me vowels ke char array `"aeiouAEIOU"` par har character ke liye inner `for` loop chalakar match check karte hain.',
        code: `(int v, int c, int d, int sp) CountBrute(string s)
{
    char[] vowels = ['a','e','i','o','u','A','E','I','O','U'];
    int v = 0, c = 0, d = 0, sp = 0;
    for (int i = 0; i < s.Length; i++)
    {
        bool isVowel = false;
        for (int k = 0; k < vowels.Length; k++)
            if (s[i] == vowels[k]) { isVowel = true; break; }
        if (isVowel) v++;
        else if ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z')) c++;
        else if (s[i] >= '0' && s[i] <= '9') d++;
        else if (s[i] == ' ') sp++;
    }
    return (v, c, d, sp);
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Intermediate me inner loop hatakar seedha 10-case `if` check likhte hain taaki har character `O(1)` me classify ho.',
        code: `(int v, int c, int d, int sp) CountDirect(string s)
{
    int v = 0, c = 0, d = 0, sp = 0;
    for (int i = 0; i < s.Length; i++)
    {
        char ch = s[i];
        if (ch=='a'||ch=='e'||ch=='i'||ch=='o'||ch=='u'||
            ch=='A'||ch=='E'||ch=='I'||ch=='O'||ch=='U') v++;
        else if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) c++;
        else if (ch >= '0' && ch <= '9') d++;
        else if (ch == ' ') sp++;
    }
    return (v, c, d, sp);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal me `ch` ko pehle ASCII `+32` se lowercase normalize karo, phir sirf 5 vowel checks aur range checks chalao — super clean aur concise!',
        code: `(int v, int c, int d, int sp) CountOptimal(string s)
{
    int v = 0, c = 0, d = 0, sp = 0;
    for (int i = 0; i < s.Length; i++)
    {
        char ch = s[i];
        if (ch >= 'A' && ch <= 'Z') ch = (char)(ch + 32);
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') v++;
        else if (ch >= 'a' && ch <= 'z') c++;
        else if (ch >= '0' && ch <= '9') d++;
        else if (ch == ' ') sp++;
    }
    return (v, c, d, sp);
}`,
      },
    ],
    tags: ['DSA', 'String', 'ASCII', 'For Loop', 'Basics'],
    updatedAt: '2026-11-28',
    createdAt: 1764202850000,
  },
  {
    id: 'dsa-str-17',
    title: '17. [String] Reverse a String Manually (Concat -> Buffer -> Two Pointers)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Reverse loop `+=` `O(n²)` -> Backward `char[]` buffer `O(n)` -> Optimal `char[]` Two-Pointer swap `O(n)`.',
    theoryDefinition:
      'String immutability makes repeated concatenation O(n²); copying into char[] and swapping from both ends reduces reversal to O(n) time.',
    hinglishContent:
      'Brute `+=` loop se `O(n²)` memory banti hai; Intermediate me backward copy `O(n)`; Optimal me `char[]` par Two Pointers se half iterations (`n/2` swaps) me reverse!',
    englishInterview:
      'In an interview, explain: "Loop concatenation costs O(n²) due to immutability, copying backwards takes O(n) writes, and two-pointer swaps on a char[] buffer reverse in O(n) time."',
    codeExample: `// 3 approaches: Concat -> Backward Buffer -> Two Pointers`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n²)',
        explanation:
          'Brute Force me ulta `for` loop chalakar `rev += s[i]` karte hain; har iteration me poora string dubara copy hota hai.',
        code: `string ReverseBrute(string s)
{
    string rev = "";
    for (int i = s.Length - 1; i >= 0; i--)
        rev += s[i];
    return rev;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `char[] buf` banakar index `0..n-1` me `s[n - 1 - i]` seedha copy karte hain (`O(n)` time, `O(n)` space).',
        code: `string ReverseBuffer(string s)
{
    int n = s.Length;
    char[] buf = new char[n];
    for (int i = 0; i < n; i++)
        buf[i] = s[n - 1 - i];
    return new string(buf);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal Two-Pointer `char[]` swap (jab `char[]` input ho toh `O(1)` space!): `l = 0, r = n - 1` se swap karte hue andar aao.',
        code: `string ReverseOptimal(string s)
{
    char[] buf = new char[s.Length];
    for (int i = 0; i < s.Length; i++) buf[i] = s[i];
    int l = 0, r = buf.Length - 1;
    while (l < r)
    {
        char tmp = buf[l]; buf[l] = buf[r]; buf[r] = tmp;
        l++; r--;
    }
    return new string(buf);
}`,
      },
    ],
    tags: ['DSA', 'String', 'Reverse', 'Two Pointers', 'Immutability'],
    updatedAt: '2026-11-28',
    createdAt: 1764202840000,
  },
  {
    id: 'dsa-str-18',
    title: '18. [String] Valid Palindrome Ignoring Case & Symbols',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Filter + Reverse `O(n²)` -> Clean `char[]` + Compare `O(n), O(n)` -> Optimal Two Pointers `O(n), O(1)`.',
    theoryDefinition:
      'In-place two pointers skip non-alphanumeric characters and compare ASCII-lowercased endpoints in O(n) time and O(1) space.',
    hinglishContent:
      'Brute: clean + reverse string; Intermediate: `char[]` buffer banakar dono end compare; Optimal: zero extra array, seedha `s` par Two Pointers `l` aur `r`!',
    englishInterview:
      'In an interview, explain: "Instead of creating a filtered copy and reversing it in O(n) space, two pointers skip symbols on the fly in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: String Reverse -> Clean Buffer -> O(1) Two Pointers`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me alphanumeric characters ko `clean` string me jodte hain aur ulta string banakar equality check karte hain.',
        code: `bool PalindromeBrute(string s)
{
    string clean = "", rev = "";
    for (int i = 0; i < s.Length; i++)
    {
        char c = s[i];
        if (c >= 'A' && c <= 'Z') c = (char)(c + 32);
        if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) clean += c;
    }
    for (int i = clean.Length - 1; i >= 0; i--) rev += clean[i];
    return clean == rev;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `char[] buf` me sirf valid lowercased characters store karke `l=0, r=len-1` compare karte hain (`O(n)` time, `O(n)` space).',
        code: `bool PalindromeBuffer(string s)
{
    char[] buf = new char[s.Length];
    int len = 0;
    for (int i = 0; i < s.Length; i++)
    {
        char c = s[i];
        if (c >= 'A' && c <= 'Z') c = (char)(c + 32);
        if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) buf[len++] = c;
    }
    int l = 0, r = len - 1;
    while (l < r) if (buf[l++] != buf[r--]) return false;
    return true;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal me koi extra array nahi banta: `s` par hi `l` aur `r` pointers invalid characters skip karke direct compare karte hain!',
        code: `bool PalindromeOptimal(string s)
{
    bool Alpha(char c) =>
        (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9');
    char Lower(char c) => (c >= 'A' && c <= 'Z') ? (char)(c + 32) : c;

    int l = 0, r = s.Length - 1;
    while (l < r)
    {
        while (l < r && !Alpha(s[l])) l++;
        while (l < r && !Alpha(s[r])) r--;
        if (Lower(s[l]) != Lower(s[r])) return false;
        l++; r--;
    }
    return true;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Palindrome', 'Two Pointers', 'O(1) Space'],
    updatedAt: '2026-11-28',
    createdAt: 1764202830000,
  },
  {
    id: 'dsa-str-19',
    title: '19. [String] Toggle Case Manually (Concat -> char[] +/-32 -> Bitwise XOR 32)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'String concat `O(n²)` -> `char[]` ASCII `+/- 32` `O(n)` -> Optimal `char[]` Bitwise `ch ^ 32` `O(n)`.',
    theoryDefinition:
      'ASCII uppercase and lowercase alphabets differ strictly at bit 5 (32). Toggling bit 5 via XOR flips case cleanly.',
    hinglishContent:
      'Brute `+=` loop `O(n²)`; Intermediate `char[]` `+32 / -32`; Optimal `char[]` + bit trick `(char)(ch ^ 32)`!',
    englishInterview:
      'In an interview, explain: "Avoiding string concatenation fixes O(n²) allocations, and XORing alphabetic characters with 32 flips case cleanly in O(n) time."',
    codeExample: `// 3 approaches: Concat -> char[] +/-32 -> XOR 32`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n²)',
        explanation:
          'Brute Force me loop me `res += ...` se naya string har step par allocate hota hai.',
        code: `string ToggleBrute(string s)
{
    string res = "";
    for (int i = 0; i < s.Length; i++)
    {
        char ch = s[i];
        if (ch >= 'A' && ch <= 'Z') res += (char)(ch + 32);
        else if (ch >= 'a' && ch <= 'z') res += (char)(ch - 32);
        else res += ch;
    }
    return res;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `char[]` buffer use karke `+32` aur `-32` offset se `O(n)` time me toggle karte hain.',
        code: `string ToggleBuffer(string s)
{
    char[] buf = new char[s.Length];
    for (int i = 0; i < s.Length; i++)
    {
        char ch = s[i];
        if (ch >= 'A' && ch <= 'Z') buf[i] = (char)(ch + 32);
        else if (ch >= 'a' && ch <= 'z') buf[i] = (char)(ch - 32);
        else buf[i] = ch;
    }
    return new string(buf);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal Bitwise XOR: alphabet check ke baad ek hi branch me `buf[i] = (char)(ch ^ 32)` se 5th bit flip hoti hai!',
        code: `string ToggleOptimalBit(string s)
{
    char[] buf = new char[s.Length];
    for (int i = 0; i < s.Length; i++)
    {
        char ch = s[i];
        bool isLetter = (ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z');
        buf[i] = isLetter ? (char)(ch ^ 32) : ch;
    }
    return new string(buf);
}`,
      },
    ],
    tags: ['DSA', 'String', 'ASCII', 'Bitwise XOR', 'Toggle Case'],
    updatedAt: '2026-11-28',
    createdAt: 1764202820000,
  },
  {
    id: 'dsa-str-20',
    title: '20. [String] First Non-Repeating Character (Nested -> Dictionary -> int[256])',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Nested count `O(n²)` -> `Dictionary<char, int>` -> Optimal fixed `int[256]` frequency array `O(n), O(1)`.',
    theoryDefinition:
      'Counting character occurrences via a fixed 256-entry ASCII array reduces O(n²) nested scanning to O(n) time and O(1) bounded space.',
    hinglishContent:
      'Brute: har `i` ke liye inner loop se count (`O(n²)`); Intermediate: `Dictionary<char, int>`; Optimal: fixed `int[256]` array (`O(1)` space, super fast!).',
    englishInterview:
      'In an interview, explain: "Nested loops take O(n²), a Dictionary handles arbitrary Unicode in O(n) time, and for ASCII a fixed int[256] array achieves O(n) time with O(1) bounded space."',
    codeExample: `// 3 approaches: Nested -> Dictionary -> int[256]`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har character `s[i]` ke liye poori string dubara scan karke count check karte hain.',
        code: `int FirstUniqueBrute(string s)
{
    for (int i = 0; i < s.Length; i++)
    {
        int count = 0;
        for (int j = 0; j < s.Length; j++)
            if (s[j] == s[i]) count++;
        if (count == 1) return i;
    }
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(k)',
        explanation:
          'Intermediate me `Dictionary<char, int>` use karke Pass 1 me counts aur Pass 2 me `freq[s[i]] == 1` dhoondhte hain.',
        code: `int FirstUniqueDict(string s)
{
    var freq = new Dictionary<char, int>();
    for (int i = 0; i < s.Length; i++)
        freq[s[i]] = freq.TryGetValue(s[i], out int c) ? c + 1 : 1;

    for (int i = 0; i < s.Length; i++)
        if (freq[s[i]] == 1) return i;
    return -1;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(2n) · Space: O(1)',
        explanation:
          'Optimal `int[256]` frequency array: zero hash overhead, seedha ASCII index lookup!',
        code: `int FirstUniqueOptimal(string s)
{
    int[] freq = new int[256];
    for (int i = 0; i < s.Length; i++) freq[s[i]]++;
    for (int i = 0; i < s.Length; i++)
        if (freq[s[i]] == 1) return i;
    return -1;
}`,
      },
    ],
    tags: ['DSA', 'String', 'First Unique', 'HashMap', 'Frequency Array'],
    updatedAt: '2026-11-28',
    createdAt: 1764202810000,
  },
  {
    id: 'dsa-str-21',
    title: '21. [String] Remove Duplicate Characters Preserving Order',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Nested check `O(n²)` -> `HashSet<char>` `O(n)` -> Optimal `bool[256]` lookup + `char[]` buffer `O(n), O(1)`.',
    theoryDefinition:
      'Tracking already-seen ASCII characters in a bool[256] array emits each unique character on first encounter in O(n) time.',
    hinglishContent:
      'Brute me backward check `O(n²)`; Intermediate me `HashSet<char>`; Optimal me fixed `bool[256]` array + `char[]` buffer!',
    englishInterview:
      'In an interview, explain: "Checking prior indices is O(n²), HashSet<char> adds hashing overhead, and bool[256] + char[] achieves O(n) time with bounded O(1) lookup space."',
    codeExample: `// 3 approaches: Nested -> HashSet -> bool[256]`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me har `s[i]` ke liye `0..write-1` output buffer me check karte hain ki pehle aaya hai ya nahi.',
        code: `string RemoveDupCharsBrute(string s)
{
    char[] buf = new char[s.Length];
    int write = 0;
    for (int i = 0; i < s.Length; i++)
    {
        bool exists = false;
        for (int j = 0; j < write; j++)
            if (buf[j] == s[i]) { exists = true; break; }
        if (!exists) buf[write++] = s[i];
    }
    return new string(buf, 0, write);
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `HashSet<char>` se `set.Add(s[i])` true hone par hi character add karte hain.',
        code: `string RemoveDupCharsHashSet(string s)
{
    var seen = new HashSet<char>();
    char[] buf = new char[s.Length];
    int write = 0;
    for (int i = 0; i < s.Length; i++)
        if (seen.Add(s[i])) buf[write++] = s[i];
    return new string(buf, 0, write);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n) output / O(1) lookup',
        explanation:
          'Optimal me `bool[256]` lookup array se bina hashing ke constant-time check hota hai.',
        code: `string RemoveDupCharsOptimal(string s)
{
    bool[] seen = new bool[256];
    char[] buf = new char[s.Length];
    int write = 0;
    for (int i = 0; i < s.Length; i++)
    {
        char ch = s[i];
        if (!seen[ch])
        {
            seen[ch] = true;
            buf[write++] = ch;
        }
    }
    return new string(buf, 0, write);
}`,
      },
    ],
    tags: ['DSA', 'String', 'HashSet', 'Deduplication', 'bool[256]'],
    updatedAt: '2026-11-28',
    createdAt: 1764202800000,
  },
  {
    id: 'dsa-str-22',
    title: '22. [String] Valid Anagram (Used-Flag Match -> Sort -> Frequency Balance)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Nested used-flag `O(n²)` -> Manual Sort `O(n²/n log n)` -> Single `int[26]` balance `O(n), O(1)`.',
    theoryDefinition:
      'Comparing two strings for anagram equivalence balances character frequencies in a single int[26] array in O(n) time and O(1) space.',
    hinglishContent:
      'Brute: `t` me `used[j]` mark karke har char match karo (`O(n²)`); Intermediate: dono sort karo; Optimal: `count[s[i]-a]++` aur `count[t[i]-a]--` (`O(n), O(1)`).',
    englishInterview:
      'In an interview, explain: "Manual matching is O(n²), sorting is O(n log n), and a single 26-slot balance array verifies anagrams in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Used-Flag -> Manual Sort -> int[26] Balance`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me `bool[] used = new bool[t.Length]` rakhkar har `s[i]` ke liye `t` me unused match dhoondhte hain.',
        code: `bool IsAnagramBrute(string s, string t)
{
    if (s.Length != t.Length) return false;
    bool[] used = new bool[t.Length];
    for (int i = 0; i < s.Length; i++)
    {
        bool matched = false;
        for (int j = 0; j < t.Length; j++)
            if (!used[j] && t[j] == s[i]) { used[j] = true; matched = true; break; }
        if (!matched) return false;
    }
    return true;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n²) manual · Space: O(n)',
        explanation:
          'Intermediate me dono strings ko `char[]` me daalkar manual insertion sort karte hain aur compare karte hain.',
        code: `bool IsAnagramSort(string s, string t)
{
    if (s.Length != t.Length) return false;
    char[] a = s.ToCharArray(), b = t.ToCharArray();
    for (int i = 1; i < a.Length; i++)
    {
        char ka = a[i], kb = b[i];
        int j = i - 1;
        while (j >= 0 && a[j] > ka) { a[j + 1] = a[j]; j--; }
        a[j + 1] = ka;
        j = i - 1;
        while (j >= 0 && b[j] > kb) { b[j + 1] = b[j]; j--; }
        b[j + 1] = kb;
    }
    for (int i = 0; i < a.Length; i++) if (a[i] != b[i]) return false;
    return true;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal `int[26]` balance array: `s` increments, `t` decrements, end me saare counts `0` hone chahiye.',
        code: `bool IsAnagramOptimal(string s, string t)
{
    if (s.Length != t.Length) return false;
    int[] count = new int[26];
    for (int i = 0; i < s.Length; i++)
    {
        count[s[i] - 'a']++;
        count[t[i] - 'a']--;
    }
    for (int i = 0; i < 26; i++)
        if (count[i] != 0) return false;
    return true;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Anagram', 'Frequency Array', 'Sorting'],
    updatedAt: '2026-11-28',
    createdAt: 1764202790000,
  },
  {
    id: 'dsa-str-23',
    title: '23. [String] Reverse Words in Sentence Without .Split()',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Manual word list `O(n²)` -> Double Reverse on `char[]` `O(n)` -> Backward scan with space clean `O(n)`.',
    theoryDefinition:
      'Word reversal without Split can extract words manually, reverse the whole char[] and each word in-place, or scan backward copying each word span forward.',
    hinglishContent:
      'Brute: manual `List<string>` me words collect karke ulta jodo; Intermediate: poora `char[]` reverse karke har word reverse karo; Optimal: backward scan + extra spaces clean!',
    englishInterview:
      'In an interview, explain: "Without Split, we can collect words manually, use the double-reverse trick in-place on a char[], or scan backward from n - 1 writing trimmed words in a single O(n) pass."',
    codeExample: `// 3 approaches: Manual Word List -> Double Reverse -> Backward Scan`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me manual loop se words extract karke `List<string>` me dalte hain aur ulta concatenate karte hain.',
        code: `string ReverseWordsBrute(string s)
{
    var words = new List<string>();
    int i = 0;
    while (i < s.Length)
    {
        while (i < s.Length && s[i] == ' ') i++;
        if (i >= s.Length) break;
        string w = "";
        while (i < s.Length && s[i] != ' ') w += s[i++];
        words.Add(w);
    }
    string ans = "";
    for (int k = words.Count - 1; k >= 0; k--)
    {
        ans += words[k];
        if (k > 0) ans += " ";
    }
    return ans;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate (Double Reverse on `char[]`): pehle poora array reverse karo, phir har individual word ke `[start..end]` ko reverse karo.',
        code: `string ReverseWordsDoubleRev(char[] c)
{
    void Rev(int l, int r) { while (l < r) { char t = c[l]; c[l] = c[r]; c[r] = t; l++; r--; } }
    Rev(0, c.Length - 1);
    int i = 0;
    while (i < c.Length)
    {
        while (i < c.Length && c[i] == ' ') i++;
        int start = i;
        while (i < c.Length && c[i] != ' ') i++;
        Rev(start, i - 1);
    }
    return new string(c);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n) output',
        explanation:
          'Optimal Backward Scan: extra leading/trailing/multiple spaces automatically clean karte hue har word seedha `res` buffer me copy karta hai.',
        code: `string ReverseWordsOptimal(string s)
{
    char[] res = new char[s.Length];
    int write = 0, i = s.Length - 1;
    while (i >= 0)
    {
        while (i >= 0 && s[i] == ' ') i--;
        if (i < 0) break;
        int end = i;
        while (i >= 0 && s[i] != ' ') i--;
        if (write > 0) res[write++] = ' ';
        for (int k = i + 1; k <= end; k++) res[write++] = s[k];
    }
    return new string(res, 0, write);
}`,
      },
    ],
    tags: ['DSA', 'String', 'Reverse Words', 'No Split', 'Two Pointers'],
    updatedAt: '2026-11-28',
    createdAt: 1764202780000,
  },
  {
    id: 'dsa-str-24',
    title: '24. [String] Manual Substring Search (Naive -> Rolling Hash -> KMP)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Naive sliding window `O(n*m)` -> Rolling Hash -> Optimal KMP LPS array `O(n + m)`.',
    theoryDefinition:
      'Pattern matching improves from O(n*m) naive sliding comparison to O(n+m) average via Rolling Hash and O(n+m) worst-case via KMP prefix function (LPS).',
    hinglishContent:
      'Brute me har index par match check (`O(n*m)`); Intermediate me Rolling Hash; Optimal KMP me `lps[]` table se `i` kabhi piche nahi jata (`O(n+m)`)!',
    englishInterview:
      'In an interview, explain: "Naive matching takes O(n*m) worst-case, Rabin-Karp rolling hash matches in O(n+m) average time, and KMP guarantees O(n+m) worst-case using an LPS array."',
    codeExample: `// 3 approaches: Naive -> Rolling Hash -> KMP`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n * m) · Space: O(1)',
        explanation:
          'Brute Force me `0..(n - m)` har start index par `pattern` ke saare `m` characters loop se check karte hain.',
        code: `int StrStrBrute(string text, string pat)
{
    int n = text.Length, m = pat.Length;
    for (int i = 0; i <= n - m; i++)
    {
        int j = 0;
        while (j < m && text[i + j] == pat[j]) j++;
        if (j == m) return i;
    }
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n + m) avg · Space: O(1)',
        explanation:
          'Intermediate (Rolling Hash): window ke characters ka rolling hash maintain karo; hash match hone par exact character compare karo.',
        code: `int StrStrRollingHash(string text, string pat)
{
    int n = text.Length, m = pat.Length;
    if (m == 0) return 0;
    if (m > n) return -1;
    long pHash = 0, wHash = 0;
    for (int i = 0; i < m; i++) { pHash += pat[i]; wHash += text[i]; }

    for (int i = 0; i <= n - m; i++)
    {
        if (wHash == pHash)
        {
            int j = 0;
            while (j < m && text[i + j] == pat[j]) j++;
            if (j == m) return i;
        }
        if (i + m < n) wHash += text[i + m] - text[i];
    }
    return -1;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n + m) worst · Space: O(m)',
        explanation:
          'Optimal KMP: pehle `lps[]` (Longest Prefix Suffix) array banao, phir mismatch par `j = lps[j - 1]` par jump karke `O(n + m)` guaranteed time me match karo.',
        code: `int StrStrKmpOptimal(string text, string pat)
{
    int n = text.Length, m = pat.Length;
    if (m == 0) return 0;
    int[] lps = new int[m];
    for (int i = 1, len = 0; i < m;)
    {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    for (int i = 0, j = 0; i < n;)
    {
        if (text[i] == pat[j]) { i++; j++; if (j == m) return i - m; }
        else if (j > 0) j = lps[j - 1];
        else i++;
    }
    return -1;
}`,
      },
    ],
    tags: ['DSA', 'String', 'KMP', 'Rabin-Karp', 'Substring Search'],
    updatedAt: '2026-11-28',
    createdAt: 1764202770000,
  },
  {
    id: 'dsa-str-25',
    title: '25. [String] Check if One String is a Rotation of Another',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Rotate & compare `O(n²)` space -> Circular Modulo Check `O(n²), O(1)` -> `a + a` + KMP `O(n)`.',
    theoryDefinition:
      'String b is a rotation of a iff lengths match and b occurs in a + a (O(n) via KMP) or matches at some circular modulo shift.',
    hinglishContent:
      'Brute: har shift par rotated `char[]` banakar check; Intermediate: circular `(shift + j) % n` check (`O(1)` space); Optimal: `a + a` me KMP se `b` search (`O(n)` time!).',
    englishInterview:
      'In an interview, explain: "Building rotated copies takes O(n²) time/space; circular modulo indexing cuts space to O(1), and running KMP on a + a achieves O(n) worst-case time."',
    codeExample: `// 3 approaches: Rotate Copy -> Circular Modulo -> Doubled String KMP`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me har `shift` ke liye rotated `char[]` banate hain aur `b` se compare karte hain.',
        code: `bool IsRotationBrute(string a, string b)
{
    if (a.Length != b.Length) return false;
    int n = a.Length;
    char[] rot = new char[n];
    for (int s = 0; s < n; s++)
    {
        for (int i = 0; i < n; i++) rot[i] = a[(s + i) % n];
        bool ok = true;
        for (int i = 0; i < n; i++) if (rot[i] != b[i]) { ok = false; break; }
        if (ok) return true;
    }
    return n == 0;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Intermediate me extra `char[]` hatakar seedha `(shift + j) % n` se check karte hain (zero extra memory).',
        code: `bool IsRotationModulo(string a, string b)
{
    if (a.Length != b.Length) return false;
    int n = a.Length;
    if (n == 0) return true;
    for (int s = 0; s < n; s++)
    {
        if (a[s] != b[0]) continue;
        int j = 0;
        while (j < n && a[(s + j) % n] == b[j]) j++;
        if (j == n) return true;
    }
    return false;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal: `b` hamesha `a + a` ka substring hoga — `a + a` par KMP chalakar `O(n)` guaranteed time me verify karo.',
        code: `bool IsRotationOptimal(string a, string b)
{
    if (a.Length != b.Length) return false;
    if (a.Length == 0) return true;
    string text = a + a;
    int n = text.Length, m = b.Length;
    int[] lps = new int[m];
    for (int i = 1, len = 0; i < m;)
    {
        if (b[i] == b[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    for (int i = 0, j = 0; i < n;)
    {
        if (text[i] == b[j]) { i++; j++; if (j == m) return true; }
        else if (j > 0) j = lps[j - 1];
        else i++;
    }
    return false;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Rotation', 'KMP', 'Modulo'],
    updatedAt: '2026-11-28',
    createdAt: 1764202760000,
  },
  {
    id: 'dsa-str-26',
    title: '26. [String] String Compression ("aaabbcc" -> "a3b2c2")',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'String concat `O(n²)` -> `StringBuilder` `O(n), O(n)` -> Optimal In-Place `char[]` Two Pointers `O(n), O(1)`.',
    theoryDefinition:
      'Run-length compression evolves from O(n²) string concatenation to O(n) StringBuilder buffering to O(n) time and O(1) space in-place char[] compression.',
    hinglishContent:
      'Brute: `res += ch + count` (`O(n²)`); Intermediate: `StringBuilder` (`O(n)` extra space); Optimal: `char[]` me hi `read` aur `write` pointers (`O(1)` space!).',
    englishInterview:
      'In an interview, explain: "String concatenation is O(n²) and StringBuilder uses O(n) buffer space; two pointers (read/write) on char[] compress in-place in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Concat -> StringBuilder -> In-Place char[]`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me consecutive groups ginkar `res += ch + count` se string jodte hain.',
        code: `string CompressBrute(string s)
{
    string res = "";
    int i = 0;
    while (i < s.Length)
    {
        char ch = s[i];
        int cnt = 0;
        while (i < s.Length && s[i] == ch) { i++; cnt++; }
        res += ch;
        if (cnt > 1) res += cnt;
    }
    return res;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `StringBuilder` use karke `O(n)` time me clean compressed string banate hain.',
        code: `string CompressBuilder(string s)
{
    var sb = new System.Text.StringBuilder();
    int i = 0;
    while (i < s.Length)
    {
        char ch = s[i];
        int cnt = 0;
        while (i < s.Length && s[i] == ch) { i++; cnt++; }
        sb.Append(ch);
        if (cnt > 1) sb.Append(cnt);
    }
    return sb.ToString();
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal In-Place `char[]`: `read` group measure karta hai, `write` character aur digits in-place overwrite karta hai.',
        code: `int CompressOptimal(char[] chars)
{
    int read = 0, write = 0;
    while (read < chars.Length)
    {
        char ch = chars[read];
        int cnt = 0;
        while (read < chars.Length && chars[read] == ch) { read++; cnt++; }
        chars[write++] = ch;
        if (cnt > 1)
        {
            string d = cnt.ToString();
            for (int k = 0; k < d.Length; k++) chars[write++] = d[k];
        }
    }
    return write;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Compression', 'Two Pointers', 'In-Place'],
    updatedAt: '2026-11-28',
    createdAt: 1764202750000,
  },
  {
    id: 'dsa-str-27',
    title: '27. [String] Longest Common Prefix Across String Array',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Horizontal shrink `O(S)` -> First/Last after Sort -> Optimal Vertical Column Scan `O(S), O(1)`.',
    theoryDefinition:
      'Vertical column scanning exits on the first character mismatch across any string in O(S) worst-case time and O(1) space.',
    hinglishContent:
      'Brute: `prefix` ko har string se compare karke chhota karo; Intermediate: sorted strings ke first aur last compare karo; Optimal: vertical column scan with early exit!',
    englishInterview:
      'In an interview, explain: "Sorting and comparing first/last works in O(m * n log n), while vertical scanning exits immediately on mismatch in O(S) time and O(1) space."',
    codeExample: `// 3 approaches: Horizontal Shrink -> First/Last -> Vertical Scan`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(S) · Space: O(m)',
        explanation:
          'Brute Force me `prefix = strs[0]` maante hain aur har string `strs[i]` ke saath matching length `k` nikal kar `prefix` shrink karte hain.',
        code: `string LcpBrute(string[] strs)
{
    if (strs.Length == 0) return "";
    string prefix = strs[0];
    for (int i = 1; i < strs.Length; i++)
    {
        int k = 0;
        while (k < prefix.Length && k < strs[i].Length && prefix[k] == strs[i][k]) k++;
        char[] sub = new char[k];
        for (int p = 0; p < k; p++) sub[p] = prefix[p];
        prefix = new string(sub);
    }
    return prefix;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n² * m) manual · Space: O(1)',
        explanation:
          'Intermediate me lexicographical sort ke baad sirf smallest (`strs[0]`) aur largest (`strs[n - 1]`) string ka common prefix nikalna kaafi hota hai.',
        code: `string LcpFirstLastSorted(string[] sortedStrs)
{
    if (sortedStrs.Length == 0) return "";
    string a = sortedStrs[0], b = sortedStrs[sortedStrs.Length - 1];
    int k = 0;
    while (k < a.Length && k < b.Length && a[k] == b[k]) k++;
    char[] res = new char[k];
    for (int i = 0; i < k; i++) res[i] = a[i];
    return new string(res);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(S) · Space: O(1) extra',
        explanation:
          'Optimal Vertical Scan: har `col` par sabhi rows check karo; mismatch hote hi instant return (bina repeated substrings banaye!).',
        code: `string LcpOptimal(string[] strs)
{
    if (strs.Length == 0) return "";
    string first = strs[0];
    for (int col = 0; col < first.Length; col++)
    {
        for (int row = 1; row < strs.Length; row++)
        {
            if (col >= strs[row].Length || strs[row][col] != first[col])
            {
                char[] res = new char[col];
                for (int i = 0; i < col; i++) res[i] = first[i];
                return new string(res);
            }
        }
    }
    return first;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Prefix', 'Vertical Scan'],
    updatedAt: '2026-11-28',
    createdAt: 1764202740000,
  },
  {
    id: 'dsa-str-28',
    title: '28. [String] Valid Parentheses ()[]{} (Pair Strip -> Stack<char> -> Manual char[] Stack)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Pair removal `O(n²)` -> `Stack<char>` `O(n)` -> Optimal zero-allocation `char[]` + `top` pointer `O(n)`.',
    theoryDefinition:
      'LIFO bracket validation improves from O(n²) iterative pair removal to O(n) Stack<char> and O(n) pre-allocated char[] array stack.',
    hinglishContent:
      'Brute me `()`/`{}`/`[]` pairs bar-bar remove karte hain (`O(n²)`); Intermediate me `Stack<char>`; Optimal me pre-sized `char[] stack` + `top = -1`!',
    englishInterview:
      'In an interview, explain: "Repeatedly stripping adjacent pairs takes O(n²); a Stack<char> solves it in O(n), and a primitive char[n] array with a top index avoids heap object overhead while staying O(n)."',
    codeExample: `// 3 approaches: Pair Strip -> Stack<char> -> Manual char[] Stack`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me jab tak adjacent matching pair `()`, `{}`, `[]` milta rahe, array shrink karke remove karte rehte hain.',
        code: `bool ValidParensBrute(string s)
{
    char[] buf = s.ToCharArray();
    int len = buf.Length;
    bool changed = true;
    while (changed)
    {
        changed = false;
        int w = 0;
        for (int i = 0; i < len; i++)
        {
            if (i + 1 < len && ((buf[i] == '(' && buf[i + 1] == ')') ||
                (buf[i] == '{' && buf[i + 1] == '}') ||
                (buf[i] == '[' && buf[i + 1] == ']')))
            {
                i++; changed = true;
            }
            else buf[w++] = buf[i];
        }
        len = w;
    }
    return len == 0;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me built-in `Stack<char>` use karke opening brackets push aur closing brackets par pop/match karte hain.',
        code: `bool ValidParensStack(string s)
{
    var st = new Stack<char>();
    for (int i = 0; i < s.Length; i++)
    {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') st.Push(c);
        else
        {
            if (st.Count == 0) return false;
            char top = st.Pop();
            if ((c == ')' && top != '(') || (c == '}' && top != '{') || (c == ']' && top != '['))
                return false;
        }
    }
    return st.Count == 0;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal manual `char[]` stack + `top` index (plus early exit if `s.Length % 2 != 0`).',
        code: `bool ValidParensOptimal(string s)
{
    if (s.Length % 2 != 0) return false;
    char[] stack = new char[s.Length];
    int top = -1;
    for (int i = 0; i < s.Length; i++)
    {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') stack[++top] = c;
        else
        {
            if (top < 0) return false;
            char open = stack[top--];
            if ((c == ')' && open != '(') || (c == '}' && open != '{') || (c == ']' && open != '['))
                return false;
        }
    }
    return top == -1;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Stack', 'Parentheses', 'LIFO'],
    updatedAt: '2026-11-28',
    createdAt: 1764202730000,
  },
  {
    id: 'dsa-str-29',
    title: '29. [String] Longest Substring Without Repeating Characters',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'All substrings `O(n²)` -> Shrink-by-1 Window `O(2n)` -> Optimal Jump-Left `lastSeen[256]` `O(n), O(1)`.',
    theoryDefinition:
      'Sliding window avoids O(n²) substring re-checks; storing lastSeen[256] indices enables O(n) single-pass left-pointer jumps.',
    hinglishContent:
      'Brute: har `(i, j)` substring me `bool[256]` se duplicate check (`O(n²)`); Intermediate: `left` ko 1-by-1 aage badhao (`O(2n)`); Optimal: `lastSeen[c]` se `left` ko seedha jump karao (`O(n)` single pass)!',
    englishInterview:
      'In an interview, explain: "Brute force checks substrings in O(n²), standard sliding window moves left step-by-step in O(2n), and tracking lastSeen[256] jumps left directly to lastSeen[c] + 1 in one O(n) pass."',
    codeExample: `// 3 approaches: Nested O(n²) -> Step Window O(2n) -> Jump Window O(n)`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har starting index `i` se aage `j` badhate hain jab tak duplicate character na mil jaye.',
        code: `int LongestUniqueBrute(string s)
{
    int maxLen = 0;
    for (int i = 0; i < s.Length; i++)
    {
        bool[] seen = new bool[256];
        for (int j = i; j < s.Length; j++)
        {
            if (seen[s[j]]) break;
            seen[s[j]] = true;
            if (j - i + 1 > maxLen) maxLen = j - i + 1;
        }
    }
    return maxLen;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(1)',
        explanation:
          'Intermediate Sliding Window: `seen[s[right]]` true hone par `while` loop se `left++` karke duplicate hatate hain.',
        code: `int LongestUniqueWindow(string s)
{
    bool[] seen = new bool[256];
    int left = 0, maxLen = 0;
    for (int right = 0; right < s.Length; right++)
    {
        while (seen[s[right]]) seen[s[left++]] = false;
        seen[s[right]] = true;
        if (right - left + 1 > maxLen) maxLen = right - left + 1;
    }
    return maxLen;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Jump Window: `lastSeen[256]` store karta hai pichla index — repeat milte hi `left = lastSeen[ch] + 1` direct jump!',
        code: `int LongestUniqueOptimal(string s)
{
    int[] lastSeen = new int[256];
    for (int i = 0; i < 256; i++) lastSeen[i] = -1;
    int left = 0, maxLen = 0;
    for (int right = 0; right < s.Length; right++)
    {
        char ch = s[right];
        if (lastSeen[ch] >= left) left = lastSeen[ch] + 1;
        lastSeen[ch] = right;
        if (right - left + 1 > maxLen) maxLen = right - left + 1;
    }
    return maxLen;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Sliding Window', 'HashMap', 'O(n)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202720000,
  },
  {
    id: 'dsa-str-30',
    title: '30. [String] Isomorphic Strings (Pairwise -> Dictionary -> Dual int[256])',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Nested equality check `O(n²)` -> Two `Dictionary<char, char>` -> Optimal dual `int[256]` arrays `O(n), O(1)`.',
    theoryDefinition:
      'Bijective character mapping between two strings ensures both forward and reverse uniqueness in O(n) time.',
    hinglishContent:
      'Brute: har pair `(i, j)` me check karo `s[i]==s[j]` matches `t[i]==t[j]` (`O(n²)`); Intermediate: two Dictionaries; Optimal: two `int[256]` arrays storing `i + 1`!',
    englishInterview:
      'In an interview, explain: "Pairwise pattern checks take O(n²), two Dictionaries verify bijection in O(n) with heap allocations, and two int[256] arrays run in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Pairwise O(n²) -> Dual Dictionary -> Dual int[256]`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har `(i, j)` pair ke liye check karte hain ki `(s[i] == s[j])` aur `(t[i] == t[j])` hamesha same result dete hain.',
        code: `bool IsomorphicBrute(string s, string t)
{
    if (s.Length != t.Length) return false;
    for (int i = 0; i < s.Length; i++)
        for (int j = i + 1; j < s.Length; j++)
            if ((s[i] == s[j]) != (t[i] == t[j])) return false;
    return true;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `sToT` aur `tToS` do `Dictionary<char, char>` rakhte hain taaki many-to-one mapping pakdi ja sake.',
        code: `bool IsomorphicDict(string s, string t)
{
    if (s.Length != t.Length) return false;
    var s2t = new Dictionary<char, char>();
    var t2s = new Dictionary<char, char>();
    for (int i = 0; i < s.Length; i++)
    {
        if (s2t.TryGetValue(s[i], out char mapped) && mapped != t[i]) return false;
        if (t2s.TryGetValue(t[i], out char rev) && rev != s[i]) return false;
        s2t[s[i]] = t[i];
        t2s[t[i]] = s[i];
    }
    return true;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal dual `int[256]` arrays: har index par `m1[s[i]] != m2[t[i]]` check karke dono me `i + 1` save karo.',
        code: `bool IsomorphicOptimal(string s, string t)
{
    if (s.Length != t.Length) return false;
    int[] m1 = new int[256], m2 = new int[256];
    for (int i = 0; i < s.Length; i++)
    {
        if (m1[s[i]] != m2[t[i]]) return false;
        m1[s[i]] = i + 1;
        m2[t[i]] = i + 1;
    }
    return true;
}`,
      },
    ],
    tags: ['DSA', 'String', 'Isomorphic', 'HashMap', 'Bijection'],
    updatedAt: '2026-11-28',
    createdAt: 1764202710000,
  },
];
