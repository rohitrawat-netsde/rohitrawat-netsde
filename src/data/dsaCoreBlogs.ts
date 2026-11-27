import type { BlogPost } from './blogsPortal';

export const DSA_CORE_BLOGS: BlogPost[] = [
  {
    id: 'dsa-search-31',
    title: '31. [Searching] Linear vs Recursive vs Iterative Binary Search (Bounds)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Linear Scan `O(n)` -> Recursive Binary Search `O(log n), O(log n)` -> Iterative Binary Search `O(log n), O(1)`.',
    theoryDefinition:
      'Binary Search halves sorted search spaces each step. Iterative binary search eliminates recursion stack overhead for true O(1) space.',
    hinglishContent:
      'Brute: Linear Search (`O(n)`). Better: Recursive Binary Search (`O(log n)` stack space). Optimal: Iterative Binary Search + `low + (high - low)/2` (`O(1)` space, zero overflow!).',
    englishInterview:
      'In an interview, explain: "Linear search is O(n), recursive binary search uses O(log n) stack space, and iterative binary search achieves O(log n) time with O(1) space and overflow-safe midpoint calculation."',
    codeExample: `// 3 approaches: Linear -> Recursive Binary -> Iterative Binary`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Brute Force (Linear Search): `0` se `n - 1` har element check karte hain — unsorted array par bhi kaam karta hai par sorted par slow hai.',
        code: `int LinearSearch(int[] arr, int target)
{
    for (int i = 0; i < arr.Length; i++)
        if (arr[i] == target) return i;
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(log n) · Space: O(log n) stack',
        explanation:
          'Intermediate (Recursive Binary Search): divide-and-conquer recursion se left ya right half search karte hain.',
        code: `int BinarySearchRec(int[] arr, int low, int high, int target)
{
    if (low > high) return -1;
    int mid = low + (high - low) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) return BinarySearchRec(arr, mid + 1, high, target);
    return BinarySearchRec(arr, low, mid - 1, target);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(log n) · Space: O(1)',
        explanation:
          'Optimal Iterative Binary Search (First Occurrence with Duplicates): match milne par `ans = mid` save karke `high = mid - 1` me aur check karte hain.',
        code: `int BinarySearchFirstOptimal(int[] arr, int target)
{
    int low = 0, high = arr.Length - 1, ans = -1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) { ans = mid; high = mid - 1; }
        else if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return ans;
}`,
      },
    ],
    tags: ['DSA', 'Searching', 'Binary Search', 'Lower Bound', 'O(log n)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202700000,
  },
  {
    id: 'dsa-search-32',
    title: '32. [Searching] Search in Rotated Sorted Array',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Linear Scan `O(n)` -> Find Pivot + 2 Binary Searches `O(2 log n)` -> Single Modified Binary Search `O(log n)`.',
    theoryDefinition:
      'At least one half around mid is always sorted in a rotated sorted array, enabling single-pass O(log n) elimination.',
    hinglishContent:
      'Brute: Linear search `O(n)`. Better: pehle pivot index dhoondho, phir left ya right me Binary Search lagao (2 passes). Optimal: ek hi Binary Search me sorted half check karke answer nikalo!',
    englishInterview:
      'In an interview, explain: "Finding the pivot first takes two O(log n) passes; single-pass modified binary search checks which half is sorted via arr[low] <= arr[mid] and narrows directly in one O(log n) pass."',
    codeExample: `// 3 approaches: Linear -> Pivot + BS -> Single Modified BS`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Brute Force me rotation ignore karke poora array ek `for` loop me scan karte hain.',
        code: `int SearchRotatedBrute(int[] arr, int target)
{
    for (int i = 0; i < arr.Length; i++)
        if (arr[i] == target) return i;
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2 log n) · Space: O(1)',
        explanation:
          'Intermediate me pehle minimum element (pivot) find karte hain, phir `[0..pivot-1]` ya `[pivot..n-1]` me normal Binary Search chalate hain.',
        code: `int SearchRotatedTwoPass(int[] arr, int target)
{
    int l = 0, r = arr.Length - 1;
    while (l < r)
    {
        int m = l + (r - l) / 2;
        if (arr[m] > arr[r]) l = m + 1;
        else r = m;
    }
    int pivot = l;
    int Bs(int lo, int hi)
    {
        while (lo <= hi)
        {
            int m = lo + (hi - lo) / 2;
            if (arr[m] == target) return m;
            if (arr[m] < target) lo = m + 1; else hi = m - 1;
        }
        return -1;
    }
    int leftTry = Bs(0, pivot - 1);
    return leftTry != -1 ? leftTry : Bs(pivot, arr.Length - 1);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(log n) · Space: O(1)',
        explanation:
          'Optimal Single Pass: `arr[low] <= arr[mid]` bata deta hai left half sorted hai; agar `target` us range me hai toh `high = mid - 1`, warna `low = mid + 1`.',
        code: `int SearchRotatedOptimal(int[] arr, int target)
{
    int low = 0, high = arr.Length - 1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[low] <= arr[mid])
        {
            if (target >= arr[low] && target < arr[mid]) high = mid - 1;
            else low = mid + 1;
        }
        else
        {
            if (target > arr[mid] && target <= arr[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
      },
    ],
    tags: ['DSA', 'Searching', 'Binary Search', 'Rotated Array', 'O(log n)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202690000,
  },
  {
    id: 'dsa-sort-33',
    title: '33. [Sorting Basic] Bubble Sort -> Selection Sort -> Insertion Sort',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Basic Bubble Sort `O(n²)` -> Selection Sort (min writes `O(n)`) -> Adaptive Insertion Sort (nearly-sorted `O(n)`).',
    theoryDefinition:
      'Elementary O(n²) sorts trade off comparisons and swaps: Bubble Sort pushes max elements right, Selection Sort minimizes swaps, and Insertion Sort excels on nearly-sorted data.',
    hinglishContent:
      'Teeno basic pure-loop sorts ek saath dekho: Bubble (swapped flag ke saath), Selection (kam swaps), aur Insertion (real-world nearly sorted data par `O(n)` fast)!',
    englishInterview:
      'In an interview, explain: "Selection Sort performs the fewest swaps (O(n)), Bubble Sort stops early with a swapped flag, and Insertion Sort runs in O(n) on nearly-sorted arrays."',
    codeExample: `// 3 basic sorting approaches: Bubble -> Selection -> Insertion`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force (Bubble Sort with early exit): adjacent elements compare karke bada element end me bubble karte hain.',
        code: `void BubbleSort(int[] arr)
{
    for (int i = 0; i < arr.Length - 1; i++)
    {
        bool swapped = false;
        for (int j = 0; j < arr.Length - 1 - i; j++)
        {
            if (arr[j] > arr[j + 1])
            {
                int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n²) · Swaps: O(n) · Space: O(1)',
        explanation:
          'Intermediate (Selection Sort): har pass me minimum element index `minIdx` dhoondh kar sirf 1 swap karta hai.',
        code: `void SelectionSort(int[] arr)
{
    for (int i = 0; i < arr.Length - 1; i++)
    {
        int minIdx = i;
        for (int j = i + 1; j < arr.Length; j++)
            if (arr[j] < arr[minIdx]) minIdx = j;
        int t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
    }
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) best / O(n²) worst · Space: O(1)',
        explanation:
          'Optimal among basic sorts (Insertion Sort): sorted left prefix me current `key` ko sahi position par shift karke insert karta hai (stable & adaptive).',
        code: `void InsertionSort(int[] arr)
{
    for (int i = 1; i < arr.Length; i++)
    {
        int key = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > key)
        {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
      },
    ],
    tags: ['DSA', 'Sorting', 'Bubble Sort', 'Selection Sort', 'Insertion Sort'],
    updatedAt: '2026-11-28',
    createdAt: 1764202680000,
  },
  {
    id: 'dsa-sort-34',
    title: '34. [Sorting Optimal] Insertion O(n²) -> Quick Sort -> Merge Sort O(n log n)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Insertion `O(n²)` -> In-Place Quick Sort (`O(n log n)` avg, `O(log n)` stack) -> Guaranteed Merge Sort (`O(n log n)` worst, stable).',
    theoryDefinition:
      'Divide-and-conquer sorting drops complexity from O(n²) to O(n log n): Quick Sort partitions in-place around a pivot, while Merge Sort guarantees O(n log n) stability.',
    hinglishContent:
      'Brute: `O(n²)` Insertion; Intermediate/Fast In-Place: Quick Sort (`Lomuto` partition); Guaranteed Worst-Case & Stable: Merge Sort (`O(n log n)` guaranteed!).',
    englishInterview:
      'In an interview, explain: "Quick Sort is in-place with great cache locality (O(n log n) average), while Merge Sort guarantees O(n log n) worst-case time and stability using O(n) auxiliary merge space."',
    codeExample: `// 3 approaches: O(n²) -> Quick Sort -> Merge Sort`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force baseline: pure `O(n²)` Insertion Sort without divide-and-conquer.',
        code: `void SortQuadratic(int[] arr)
{
    for (int i = 1; i < arr.Length; i++)
    {
        int key = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > key) { arr[j + 1] = arr[j]; j--; }
        arr[j + 1] = key;
    }
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n log n) avg / O(n²) worst · Space: O(log n)',
        explanation:
          'Intermediate (Quick Sort In-Place): pivot choose karke chhote elements left aur bade right me partition karte hain.',
        code: `void QuickSort(int[] arr, int low, int high)
{
    if (low >= high) return;
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; j++)
    {
        if (arr[j] <= pivot)
        {
            i++;
            int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
    }
    int tmp = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = tmp;
    int p = i + 1;
    QuickSort(arr, low, p - 1);
    QuickSort(arr, p + 1, high);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n log n) guaranteed · Space: O(n)',
        explanation:
          'Optimal Stable Worst-Case (Merge Sort): array ko aadha divide karke two-pointer merge se sorted combine karta hai.',
        code: `void MergeSort(int[] arr, int l, int r)
{
    if (l >= r) return;
    int mid = l + (r - l) / 2;
    MergeSort(arr, l, mid);
    MergeSort(arr, mid + 1, r);

    int[] tmp = new int[r - l + 1];
    int i = l, j = mid + 1, k = 0;
    while (i <= mid && j <= r) tmp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
    while (i <= mid) tmp[k++] = arr[i++];
    while (j <= r) tmp[k++] = arr[j++];
    for (int p = 0; p < tmp.Length; p++) arr[l + p] = tmp[p];
}`,
      },
    ],
    tags: ['DSA', 'Sorting', 'Quick Sort', 'Merge Sort', 'O(n log n)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202670000,
  },
  {
    id: 'dsa-bit-35',
    title: '35. [Bit Manipulation] Count Set Bits & Power of 2 (Div-by-2 -> Shift -> Kernighan)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Modulo `% 2` / `/ 2` -> Right-shift `(n & 1)` -> Optimal Brian Kernighan `n &= (n - 1)` `O(setBits)`.',
    theoryDefinition:
      'Clearing the lowest set bit via `n & (n - 1)` enables O(1) power-of-two detection and O(setBits) popcount.',
    hinglishContent:
      'Brute: `n % 2` aur `n /= 2` loop; Intermediate: `n & 1` aur `n >>= 1` (32 iterations); Optimal: `n &= (n - 1)` sirf set bits jitni baar chalta hai!',
    englishInterview:
      'In an interview, explain: "Division/modulo or right-shifting checks all 32 bits; Brian Kernighan’s `n &= (n - 1)` clears only set bits, running in O(k) iterations and checking powers of two in O(1)."',
    codeExample: `// 3 approaches: Modulo/Div -> Right Shift -> Brian Kernighan`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(log n) · Space: O(1)',
        explanation:
          'Brute Force me arithmetic `% 2` aur `/ 2` loop se set bits ginte hain aur Power of 2 check karte hain.',
        code: `int CountBitsArithmetic(int n)
{
    int count = 0;
    while (n > 0)
    {
        if (n % 2 == 1) count++;
        n /= 2;
    }
    return count;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(32) · Space: O(1)',
        explanation:
          'Intermediate me bitwise `(n & 1)` aur right-shift `n >>= 1` use karte hain (arithmetic division se fast).',
        code: `int CountBitsShift(int n)
{
    int count = 0;
    while (n > 0)
    {
        count += (n & 1);
        n >>= 1;
    }
    return count;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(setBits) / O(1) · Space: O(1)',
        explanation:
          'Optimal Brian Kernighan: `n &= (n - 1)` har step par rightmost `1` bit uda deta hai; Power of 2 ke liye `n > 0 && (n & (n - 1)) == 0`.',
        code: `bool IsPowerOfTwo(int n) => n > 0 && (n & (n - 1)) == 0;

int CountBitsOptimal(int n)
{
    int count = 0;
    while (n > 0)
    {
        n &= (n - 1);
        count++;
    }
    return count;
}`,
      },
    ],
    tags: ['DSA', 'Bit Manipulation', 'Kernighan', 'Power of 2', 'O(1)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202660000,
  },
  {
    id: 'dsa-bit-36',
    title: '36. [Bit Manipulation] Single Non-Repeating Number (Loop -> Dictionary -> XOR)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Nested count `O(n²)` -> `Dictionary` `O(n), O(n)` -> Optimal `XOR` cancellation `O(n), O(1)`.',
    theoryDefinition:
      'XOR cancels duplicate pairs via a ^ a = 0, isolating the unique element in O(n) time and O(1) space.',
    hinglishContent:
      'Brute: har number ka inner count `O(n²)`; Intermediate: `Dictionary` (`O(n)` space); Optimal: sabko XOR kar do (`O(1)` space)!',
    englishInterview:
      'In an interview, explain: "Nested loops cost O(n²) and a Dictionary uses O(n) space; XORing all elements cancels pairs via x ^ x = 0 in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Nested -> Dictionary -> XOR`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har element `arr[i]` ke liye poora array scan karke count == 1 wala number return karte hain.',
        code: `int SingleBrute(int[] arr)
{
    for (int i = 0; i < arr.Length; i++)
    {
        int cnt = 0;
        for (int j = 0; j < arr.Length; j++)
            if (arr[j] == arr[i]) cnt++;
        if (cnt == 1) return arr[i];
    }
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(n)',
        explanation:
          'Intermediate me `Dictionary<int, int>` me counts store karke `count == 1` wala key return karte hain.',
        code: `int SingleHashMap(int[] arr)
{
    var freq = new Dictionary<int, int>();
    for (int i = 0; i < arr.Length; i++)
        freq[arr[i]] = freq.TryGetValue(arr[i], out int c) ? c + 1 : 1;
    foreach (var kv in freq)
        if (kv.Value == 1) return kv.Key;
    return -1;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal XOR: `ans ^= arr[i]` — saare pairs zero ho jate hain aur single number bachta hai!',
        code: `int SingleOptimalXor(int[] arr)
{
    int ans = 0;
    for (int i = 0; i < arr.Length; i++) ans ^= arr[i];
    return ans;
}`,
      },
    ],
    tags: ['DSA', 'Bit Manipulation', 'XOR', 'Single Number', 'O(1) Space'],
    updatedAt: '2026-11-28',
    createdAt: 1764202650000,
  },
  {
    id: 'dsa-hash-37',
    title: '37. [HashMap] Group Anagrams (Pairwise -> Sorted-Key Map -> Frequency-Key Map)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Nested Anagram Compare `O(n² * k)` -> Sorted Word Key `O(n * k log k)` -> Optimal `int[26]` Signature Key `O(n * k)`.',
    theoryDefinition:
      'Grouping anagrams improves from O(n² * k) pairwise checks to O(n * k log k) sorted keys to O(n * k) frequency-count signature keys in a Dictionary.',
    hinglishContent:
      'Brute: `visited[]` rakhkar har pair ko anagram check karo (`O(n² * k)`); Intermediate: har word sort karke Dictionary key banao (`O(n * k log k)`); Optimal: 26-letter frequency signature key (`O(n * k)`)!',
    englishInterview:
      'In an interview, explain: "Pairwise grouping is O(n² * k), sorting each word as a Dictionary key is O(n * k log k), and computing a 26-count frequency signature reduces time to O(n * k)."',
    codeExample: `// 3 approaches: Pairwise -> Sorted Key -> Frequency Signature`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n² * k) · Space: O(n * k)',
        explanation:
          'Brute Force me `bool[] grouped` rakhkar har ungrouped word ke saath baaki words ko anagram helper se match karke group banate hain.',
        code: `IList<IList<string>> GroupAnagramsBrute(string[] strs)
{
    bool IsAna(string a, string b)
    {
        if (a.Length != b.Length) return false;
        int[] cnt = new int[26];
        for (int i = 0; i < a.Length; i++) { cnt[a[i] - 'a']++; cnt[b[i] - 'a']--; }
        for (int i = 0; i < 26; i++) if (cnt[i] != 0) return false;
        return true;
    }
    var res = new List<IList<string>>();
    bool[] used = new bool[strs.Length];
    for (int i = 0; i < strs.Length; i++)
    {
        if (used[i]) continue;
        var grp = new List<string> { strs[i] };
        used[i] = true;
        for (int j = i + 1; j < strs.Length; j++)
            if (!used[j] && IsAna(strs[i], strs[j])) { grp.Add(strs[j]); used[j] = true; }
        res.Add(grp);
    }
    return res;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n * k²) · Space: O(n * k)',
        explanation:
          'Intermediate me har word ko manual insertion sort karke canonical string key banate hain aur `Dictionary` me group karte hain.',
        code: `IList<IList<string>> GroupAnagramsSortedKey(string[] strs)
{
    var map = new Dictionary<string, IList<string>>();
    for (int i = 0; i < strs.Length; i++)
    {
        char[] c = strs[i].ToCharArray();
        for (int a = 1; a < c.Length; a++)
        {
            char keyC = c[a]; int b = a - 1;
            while (b >= 0 && c[b] > keyC) { c[b + 1] = c[b]; b--; }
            c[b + 1] = keyC;
        }
        string key = new string(c);
        if (!map.TryGetValue(key, out var list)) map[key] = list = new List<string>();
        list.Add(strs[i]);
    }
    return new List<IList<string>>(map.Values);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n * k) · Space: O(n * k)',
        explanation:
          'Optimal Frequency Signature Key: har word ke 26-letter counts ko key me convert karke bina sort kiye `O(n * k)` me group karte hain.',
        code: `IList<IList<string>> GroupAnagramsOptimal(string[] strs)
{
    var map = new Dictionary<string, IList<string>>();
    for (int i = 0; i < strs.Length; i++)
    {
        int[] freq = new int[26];
        string w = strs[i];
        for (int c = 0; c < w.Length; c++) freq[w[c] - 'a']++;
        var sb = new System.Text.StringBuilder();
        for (int k = 0; k < 26; k++) sb.Append('#').Append(freq[k]);
        string key = sb.ToString();
        if (!map.TryGetValue(key, out var list)) map[key] = list = new List<string>();
        list.Add(w);
    }
    return new List<IList<string>>(map.Values);
}`,
      },
    ],
    tags: ['DSA', 'HashMap', 'Dictionary', 'Group Anagrams', 'O(n*k)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202640000,
  },
  {
    id: 'dsa-hash-38',
    title: '38. [HashSet] Longest Consecutive Sequence (Loop -> Sort -> HashSet)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Linear next-search `O(n³)` -> Manual Sort `O(n²/n log n)` -> Optimal `HashSet` sequence-head check `O(n)`.',
    theoryDefinition:
      'Starting consecutive expansion only when !set.Contains(num - 1) ensures each number is visited at most twice, yielding O(n) time.',
    hinglishContent:
      'Brute: har number se `curr + 1` array me linear dhoondho (`O(n²)`); Intermediate: sort karke consecutive gino; Optimal: `HashSet` me daalkar sirf `!set.Contains(num - 1)` sequence heads expand karo (`O(n)`)!',
    englishInterview:
      'In an interview, explain: "Linear probing per element is O(n²/n³) and sorting takes O(n log n); inserting into a HashSet and expanding only from sequence heads (!set.Contains(x - 1)) achieves O(n) time and O(n) space."',
    codeExample: `// 3 approaches: Linear Search -> Sort Scan -> HashSet O(n)`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har `arr[i]` se `curr + 1` ko array me linear loop se search karte hain jab tak streak toot na jaye.',
        code: `int LongestConsecBrute(int[] arr)
{
    bool Has(int target)
    {
        for (int k = 0; k < arr.Length; k++) if (arr[k] == target) return true;
        return false;
    }
    int best = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        int curr = arr[i], streak = 1;
        while (Has(curr + 1)) { curr++; streak++; }
        if (streak > best) best = streak;
    }
    return best;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n log n) / O(n²) · Space: O(1)',
        explanation:
          'Intermediate me array sort karke duplicates skip karte hue `arr[i] == arr[i - 1] + 1` streaks ginte hain.',
        code: `int LongestConsecSort(int[] arr)
{
    if (arr.Length == 0) return 0;
    for (int i = 1; i < arr.Length; i++)
    {
        int key = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > key) { arr[j + 1] = arr[j]; j--; }
        arr[j + 1] = key;
    }
    int best = 1, curr = 1;
    for (int i = 1; i < arr.Length; i++)
    {
        if (arr[i] == arr[i - 1]) continue;
        if (arr[i] == arr[i - 1] + 1) curr++;
        else curr = 1;
        if (curr > best) best = curr;
    }
    return best;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal HashSet: `set` me sab daalo; agar `set.Contains(num - 1)` true hai toh skip karo, warna sequence head se `while (set.Contains(curr + 1))` gino!',
        code: `int LongestConsecOptimal(int[] arr)
{
    var set = new HashSet<int>();
    for (int i = 0; i < arr.Length; i++) set.Add(arr[i]);
    int best = 0;
    foreach (int num in set)
    {
        if (set.Contains(num - 1)) continue;
        int curr = num, streak = 1;
        while (set.Contains(curr + 1)) { curr++; streak++; }
        if (streak > best) best = streak;
    }
    return best;
}`,
      },
    ],
    tags: ['DSA', 'HashSet', 'Consecutive Sequence', 'O(n)', 'Interview'],
    updatedAt: '2026-11-28',
    createdAt: 1764202630000,
  },
];
