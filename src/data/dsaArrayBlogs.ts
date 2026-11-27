import type { BlogPost } from './blogsPortal';

export const DSA_ARRAY_BLOGS: BlogPost[] = [
  {
    id: 'dsa-arr-01',
    title: '01. [Array] Sum, Average, Min & Max Without Predefined Methods',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Pure `for` loop se array ka Sum, Average, Min aur Max nikalna — 2-pass Brute, 1-pass Min/Max Separate, aur Optimal Single Pass.',
    theoryDefinition:
      'Linear array traversal visits indices 0..n-1 sequentially. Initializing min and max to arr[0] (instead of 0) ensures correctness even for all-negative arrays in O(n) time and O(1) space.',
    hinglishContent:
      'Beginners aksar `max = 0` rakh dete hain, jo negative array `[-5, -2, -9]` par fail hota hai! Hamesha `min = arr[0], max = arr[0]` se start karo aur index `1` se loop chalao.',
    englishInterview:
      'In an interview, explain: "I compare brute-force multiple passes vs an optimal single O(n) pass initialized with arr[0] so negative arrays are handled cleanly in O(1) space."',
    codeExample: `// Optimal Single Pass: O(n) Time, O(1) Space`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me hum har element `arr[i]` ko baaki sabhi elements `arr[j]` se compare karke check karte hain ki kya koi aur usse chhota ya bada hai, aur alag loop me sum nikalte hain.',
        code: `(int min, int max, int sum) AnalyzeBrute(int[] arr)
{
    int min = arr[0], max = arr[0], sum = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        sum += arr[i];
        bool isSmallest = true, isLargest = true;
        for (int j = 0; j < arr.Length; j++)
        {
            if (arr[j] < arr[i]) isSmallest = false;
            if (arr[j] > arr[i]) isLargest = false;
        }
        if (isSmallest) min = arr[i];
        if (isLargest) max = arr[i];
    }
    return (min, max, sum);
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(3n) · Space: O(1)',
        explanation:
          'Intermediate approach me hum 3 alag-alag simple `for` loops chalate hain — pehla sum ke liye, doosra min ke liye, teesra max ke liye. Code easy hai par array 3 baar traverse hota hai.',
        code: `(int sum, int min, int max) AnalyzeThreePass(int[] arr)
{
    int sum = 0;
    for (int i = 0; i < arr.Length; i++) sum += arr[i];

    int min = arr[0];
    for (int i = 1; i < arr.Length; i++)
        if (arr[i] < min) min = arr[i];

    int max = arr[0];
    for (int i = 1; i < arr.Length; i++)
        if (arr[i] > max) max = arr[i];

    return (sum, min, max);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal me ek hi `for` loop (`i = 1` se `n - 1`) me Sum, Min, Max aur Average teeno calculate ho jate hain — sirf 1 pass aur zero extra memory.',
        code: `(int sum, double avg, int min, int max) AnalyzeOptimal(int[] arr)
{
    if (arr.Length == 0) return (0, 0, 0, 0);
    int sum = arr[0], min = arr[0], max = arr[0];

    for (int i = 1; i < arr.Length; i++)
    {
        sum += arr[i];
        if (arr[i] < min) min = arr[i];
        if (arr[i] > max) max = arr[i];
    }
    return (sum, (double)sum / arr.Length, min, max);
}`,
      },
    ],
    tags: ['DSA', 'Array', 'For Loop', 'Min Max', 'Single Pass'],
    updatedAt: '2026-11-28',
    createdAt: 1764203000000,
  },
  {
    id: 'dsa-arr-02',
    title: '02. [Array] Second Largest & Second Smallest (Brute -> Better -> Optimal)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Manual Bubble Sort `O(n²)` -> 2-pass `O(2n)` -> Single-pass `O(n), O(1)` duplicate values ko safely handle karte hue.',
    theoryDefinition:
      'Finding the second largest element without sorting tracks first and second initialized to int.MinValue, ignoring duplicates equal to first.',
    hinglishContent:
      'Duplicates `[10, 10, 5]` par dhyan rakhna padta hai: `arr[n - 2]` tab fail hota hai jab max duplicate ho, isliye backward unique scan ya `arr[i] != first` check zaroori hai.',
    englishInterview:
      'In an interview, explain: "Manual sorting takes O(n²) or O(n log n), a two-pass scan takes O(2n), and single-pass tracking of first and second handles duplicates in O(n) time and O(1) space."',
    codeExample: `// Optimal Single Pass: O(n) Time, O(1) Space`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me pehle manual Bubble/Selection loop se array sort karte hain, phir end (`n - 2`) se piche aate hain jab tak `arr[i] != arr[n - 1]` (largest se chhota pehla unique) na mile.',
        code: `int SecondLargestBrute(int[] arr)
{
    int n = arr.Length;
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (arr[j] > arr[j + 1])
            {
                int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
            }

    int largest = arr[n - 1];
    for (int i = n - 2; i >= 0; i--)
        if (arr[i] != largest) return arr[i];

    return int.MinValue;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(1)',
        explanation:
          'Intermediate (Better) me bina sort kiye 2 passes lagate hain: Pass 1 me `largest` nikalte hain, Pass 2 me `largest` ko ignore karke sabse bada element dhoondhte hain.',
        code: `int SecondLargestBetter(int[] arr)
{
    int largest = arr[0];
    for (int i = 1; i < arr.Length; i++)
        if (arr[i] > largest) largest = arr[i];

    int second = int.MinValue;
    for (int i = 0; i < arr.Length; i++)
        if (arr[i] != largest && arr[i] > second)
            second = arr[i];

    return second;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal me sirf ek single loop me `first` aur `second` update hote hain: naya bada milne par `second = first; first = arr[i]`, aur beech me aane par `arr[i] != first` check karke `second` update hota hai.',
        code: `int SecondLargestOptimal(int[] arr)
{
    int first = int.MinValue, second = int.MinValue;
    for (int i = 0; i < arr.Length; i++)
    {
        if (arr[i] > first)
        {
            second = first;
            first = arr[i];
        }
        else if (arr[i] > second && arr[i] != first)
        {
            second = arr[i];
        }
    }
    return second;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Second Largest', 'Single Pass', 'O(n)'],
    updatedAt: '2026-11-28',
    createdAt: 1764202990000,
  },
  {
    id: 'dsa-arr-03',
    title: '03. [Array] Check if Array is Sorted & Count Rotations',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'All future pairs `O(n²)` -> Adjacent pair loop `O(n)` -> Binary Search minimum index for rotation count `O(log n)`.',
    theoryDefinition:
      'A sorted array satisfies arr[i] >= arr[i - 1] for all 1 <= i < n. In a rotated sorted array, the index of the minimum element equals the number of right rotations.',
    hinglishContent:
      'Sorted check ke liye har adjacent pair check karna kaafi hai (`O(n)`). Agar rotated sorted array me rotation count nikalna ho toh Binary Search se `O(log n)` me minimum index mil jata hai.',
    englishInterview:
      'In an interview, explain: "Brute force checks every (i, j) pair in O(n²), adjacent traversal verifies order in O(n), and Binary Search finds the pivot/rotation count in O(log n)."',
    codeExample: `// Optimal adjacent & binary search rotation check`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har element `arr[i]` ke liye aage ke saare elements `arr[j]` (`j > i`) check karte hain ki koi chhota element aage toh nahi hai.',
        code: `bool IsSortedBrute(int[] arr)
{
    for (int i = 0; i < arr.Length; i++)
        for (int j = i + 1; j < arr.Length; j++)
            if (arr[j] < arr[i]) return false;
    return true;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Intermediate me adjacent elements `arr[i] < arr[i - 1]` check karte hain (ek hi loop). Rotated-sorted check ke liye circular inversion count `drops <= 1` ginte hain.',
        code: `bool IsSortedAndRotated(int[] arr)
{
    int drops = 0, n = arr.Length;
    for (int i = 0; i < n; i++)
        if (arr[i] > arr[(i + 1) % n]) drops++;
    return drops <= 1;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(log n) · Space: O(1)',
        explanation:
          'Optimal (Rotation Count on distinct rotated sorted array): Binary Search se pivot/minimum element ka index `O(log n)` me nikalte hain — wahi exact rotation count hai!',
        code: `int CountRotationsOptimal(int[] arr)
{
    int low = 0, high = arr.Length - 1;
    while (low < high)
    {
        int mid = low + (high - low) / 2;
        if (arr[mid] > arr[high]) low = mid + 1;
        else high = mid;
    }
    return low; // index of smallest element = rotation count
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Sorted Check', 'Rotation', 'Binary Search'],
    updatedAt: '2026-11-28',
    createdAt: 1764202980000,
  },
  {
    id: 'dsa-arr-04',
    title: '04. [Array] Reverse an Array In-Place (Extra Array -> Recursive -> Two Pointers)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Extra temp array `O(n)` space -> Recursive swap `O(n)` stack -> Optimal iterative Two Pointers `O(1)` space.',
    theoryDefinition:
      'Array reversal mirrors indices i and n - 1 - i. Iterative two pointers perform n/2 in-place swaps in O(n) time and O(1) space.',
    hinglishContent:
      'Sabse pehle extra array wala idea aata hai (`O(n)` space), phir recursive two-pointer (`O(n)` call stack), aur sabse best hai iterative `while (left < right)` swap (`O(1)` extra space!).',
    englishInterview:
      'In an interview, explain: "A copy-backwards array uses O(n) space and recursion uses O(n) call stack space; iterative two-pointer swapping runs in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Extra Array -> Recursive -> Iterative Two Pointers`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(2n) · Space: O(n)',
        explanation:
          'Brute Force me ek naya array `copy` banate hain, usme piche se elements daalte hain, aur phir wapas original `arr` me copy karte hain (`O(n)` extra memory).',
        code: `void ReverseBrute(int[] arr)
{
    int n = arr.Length;
    int[] copy = new int[n];
    for (int i = 0; i < n; i++) copy[i] = arr[n - 1 - i];
    for (int i = 0; i < n; i++) arr[i] = copy[i];
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n) stack',
        explanation:
          'Intermediate (Recursive) me extra array nahi banate, par recursion `ReverseRec(arr, l + 1, r - 1)` ki wajah se call stack `O(n/2)` space use karta hai.',
        code: `void ReverseRecursive(int[] arr, int l, int r)
{
    if (l >= r) return;
    int tmp = arr[l]; arr[l] = arr[r]; arr[r] = tmp;
    ReverseRecursive(arr, l + 1, r - 1);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal iterative Two Pointers `left = 0` aur `right = n - 1` se swap karta hai — zero extra array, zero recursion stack!',
        code: `void ReverseOptimal(int[] arr)
{
    int left = 0, right = arr.Length - 1;
    while (left < right)
    {
        int tmp = arr[left];
        arr[left] = arr[right];
        arr[right] = tmp;
        left++;
        right--;
    }
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Reverse', 'Two Pointers', 'O(1) Space'],
    updatedAt: '2026-11-28',
    createdAt: 1764202970000,
  },
  {
    id: 'dsa-arr-05',
    title: '05. [Array] Remove Duplicates from Sorted Array (Nested -> HashSet -> Two Pointers)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Manual unique check `O(n²)` -> HashSet `O(n), O(n)` -> Optimal Two-Pointer in-place `O(n), O(1)`.',
    theoryDefinition:
      'On sorted arrays, equal elements are contiguous, letting a slow write pointer and fast scanner overwrite duplicates in-place in O(n) time and O(1) space.',
    hinglishContent:
      'Brute force me har item ke liye temp array check karte hain (`O(n²)`). Intermediate me `HashSet` lagakar `O(n)` space use hota hai. Optimal me sorted property use karke `i` aur `j` pointers se in-place overwrite karte hain (`O(1)` space!).',
    englishInterview:
      'In an interview, explain: "Nested duplicate checks take O(n²), a HashSet takes O(n) extra space, and the optimal slow/fast two-pointer scan exploits sorted order to run in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Nested -> HashSet -> Two Pointers`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(n)',
        explanation:
          'Brute Force me temp array `unique` banate hain aur har `arr[i]` ke liye loop chalakar check karte hain ki woh pehle se `unique` me hai ya nahi.',
        code: `int RemoveDuplicatesBrute(int[] arr)
{
    int[] unique = new int[arr.Length];
    int k = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        bool found = false;
        for (int u = 0; u < k; u++)
            if (unique[u] == arr[i]) { found = true; break; }
        if (!found) unique[k++] = arr[i];
    }
    for (int i = 0; i < k; i++) arr[i] = unique[i];
    return k;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `HashSet<int>` use karke `O(1)` average lookup se duplicates filter karte hain aur unique elements wapas array me likhte hain.',
        code: `int RemoveDuplicatesHashSet(int[] arr)
{
    var set = new HashSet<int>();
    int k = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        if (set.Add(arr[i])) arr[k++] = arr[i];
    }
    return k;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Two Pointers: `i = 0` par first unique fix rakho, `j = 1` se scan karo; jab bhi `arr[j] != arr[i]`, `i++` karke `arr[i] = arr[j]` likh do.',
        code: `int RemoveDuplicatesOptimal(int[] arr)
{
    if (arr.Length == 0) return 0;
    int i = 0;
    for (int j = 1; j < arr.Length; j++)
    {
        if (arr[j] != arr[i])
        {
            i++;
            arr[i] = arr[j];
        }
    }
    return i + 1;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Two Pointers', 'HashSet', 'In-Place'],
    updatedAt: '2026-11-28',
    createdAt: 1764202960000,
  },
  {
    id: 'dsa-arr-06',
    title: '06. [Array] Left Rotate Array by K Steps (Shift -> Temp Buffer -> Reversal)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '1-by-1 shift `O(n*k)` -> Temp array `O(n), O(k)` -> Optimal 3-step Reversal Algorithm `O(n), O(1)`.',
    theoryDefinition:
      'Left rotating by k = k % n moves [0..k-1] behind [k..n-1]. Reversing both segments individually and then reversing the full array achieves this in O(n) time and O(1) space.',
    hinglishContent:
      'Teeno steps clear samjho: Brute me `k` baar ek-ek shift (`O(n*k)`). Better me pehle `k` items temp buffer me save karke baaki shift karo (`O(k)` space). Optimal me 3 manual reversals lagao (`O(1)` space!).',
    englishInterview:
      'In an interview, explain: "Shifting one-by-one is O(n*k) and temp-copying costs O(k) space; the three-reverse trick rotates in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Shift -> Temp -> Reversal`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n * k) · Space: O(1)',
        explanation:
          'Brute Force me outer loop `k` baar chalta hai aur har step me `arr[0]` ko save karke poora array 1 step left shift karte hain.',
        code: `void RotateLeftBrute(int[] arr, int k)
{
    int n = arr.Length;
    if (n == 0) return;
    k %= n;
    for (int step = 0; step < k; step++)
    {
        int first = arr[0];
        for (int i = 0; i < n - 1; i++) arr[i] = arr[i + 1];
        arr[n - 1] = first;
    }
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(k)',
        explanation:
          'Intermediate me pehle `k` elements ko `temp[k]` me store karo, baaki `n - k` elements ko left shift karo, aur end me `temp` wapas daal do.',
        code: `void RotateLeftTemp(int[] arr, int k)
{
    int n = arr.Length;
    if (n == 0) return;
    k %= n;
    int[] temp = new int[k];
    for (int i = 0; i < k; i++) temp[i] = arr[i];
    for (int i = k; i < n; i++) arr[i - k] = arr[i];
    for (int i = 0; i < k; i++) arr[n - k + i] = temp[i];
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Reversal Algorithm: `[0..k-1]` reverse karo, `[k..n-1]` reverse karo, aur phir poora `[0..n-1]` reverse karo — `O(n)` time, `O(1)` space!',
        code: `void Rev(int[] arr, int l, int r)
{
    while (l < r)
    {
        int t = arr[l]; arr[l] = arr[r]; arr[r] = t;
        l++; r--;
    }
}

void RotateLeftOptimal(int[] arr, int k)
{
    int n = arr.Length;
    if (n == 0) return;
    k %= n;
    Rev(arr, 0, k - 1);
    Rev(arr, k, n - 1);
    Rev(arr, 0, n - 1);
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Rotation', 'Reversal Algorithm', 'O(1) Space'],
    updatedAt: '2026-11-28',
    createdAt: 1764202950000,
  },
  {
    id: 'dsa-arr-07',
    title: '07. [Array] Move All Zeros to End Preserving Relative Order',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Extra temp array `O(n)` space -> 2-pass overwrite -> Optimal Single-Pass Two-Pointer swap `O(n), O(1)`.',
    theoryDefinition:
      'A write index tracks the boundary of non-zero elements, swapping every non-zero element forward in a single O(n) pass with O(1) space.',
    hinglishContent:
      'Brute me naya array banate hain; Better me 2 passes me non-zeros aage likh kar baki indices zero karte hain; Optimal me 1 pass me swap karke kaam khatam!',
    englishInterview:
      'In an interview, explain: "A temp array costs O(n) space and two-pass overwriting does extra writes; single-pass two-pointer swapping handles everything in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Temp Array -> 2-Pass Overwrite -> 1-Pass Swap`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(2n) · Space: O(n)',
        explanation:
          'Brute Force me ek temp array banakar saare non-zero elements copy karte hain (baki 0 default rehte hain) aur phir wapas `arr` me daalte hain.',
        code: `void MoveZerosBrute(int[] arr)
{
    int[] temp = new int[arr.Length];
    int k = 0;
    for (int i = 0; i < arr.Length; i++)
        if (arr[i] != 0) temp[k++] = arr[i];
    for (int i = 0; i < arr.Length; i++) arr[i] = temp[i];
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(1)',
        explanation:
          'Intermediate me extra array hatakar 2 loops lagate hain: Pass 1 me saare non-zero aage overwrite karo, Pass 2 me `pos` se end tak `0` bhar do.',
        code: `void MoveZerosTwoPass(int[] arr)
{
    int pos = 0;
    for (int i = 0; i < arr.Length; i++)
        if (arr[i] != 0) arr[pos++] = arr[i];
    while (pos < arr.Length) arr[pos++] = 0;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Single Pass: `pos = 0` rakho; jab `arr[i] != 0` mile, `arr[pos]` aur `arr[i]` swap karo (jab `i != pos`) aur `pos++` karo.',
        code: `void MoveZerosOptimal(int[] arr)
{
    int pos = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        if (arr[i] != 0)
        {
            if (i != pos)
            {
                int tmp = arr[pos]; arr[pos] = arr[i]; arr[i] = tmp;
            }
            pos++;
        }
    }
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Two Pointers', 'Partitioning'],
    updatedAt: '2026-11-28',
    createdAt: 1764202940000,
  },
  {
    id: 'dsa-arr-08',
    title: '08. [Array] Find Missing Number from 1 to N (Loop -> Hash -> XOR)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Nested search `O(n²)` -> `bool[]` / Hash `O(n), O(n)` -> Optimal Sum / Overflow-safe XOR `O(n), O(1)`.',
    theoryDefinition:
      'Missing number in 1..n can be found via nested linear checks O(n²), a boolean presence array O(n)/O(n), or XORing 1..n with all elements in O(n)/O(1) without overflow.',
    hinglishContent:
      'Brute me 1..n har number search hota hai (`O(n²)`). Intermediate me `bool[n + 1]` array se `O(n)` space lagti hai. Optimal XOR me koi extra array nahi aur integer overflow bhi nahi!',
    englishInterview:
      'In an interview, explain: "Nested checks take O(n²) and a seen array takes O(n) space; XORing 1..n with all elements finds the missing number in O(n) time and O(1) space without overflow."',
    codeExample: `// 3 approaches: Nested -> Bool Seen Array -> XOR`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me `num = 1` se `n` har number ke liye array me linear search chalate hain; jo number nahi mila wahi missing hai.',
        code: `int MissingBrute(int[] arr, int n)
{
    for (int num = 1; num <= n; num++)
    {
        bool found = false;
        for (int i = 0; i < arr.Length; i++)
            if (arr[i] == num) { found = true; break; }
        if (!found) return num;
    }
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `bool[n + 1]` array banakar har present element ko `seen[arr[i]] = true` mark karte hain, phir index `1..n` me `false` dhoondhte hain.',
        code: `int MissingHashing(int[] arr, int n)
{
    bool[] seen = new bool[n + 1];
    for (int i = 0; i < arr.Length; i++) seen[arr[i]] = true;
    for (int num = 1; num <= n; num++)
        if (!seen[num]) return num;
    return -1;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal XOR approach: `1..n` aur saare `arr[i]` ko XOR karne par duplicates cancel (`x ^ x = 0`) hokar exact missing number bachta hai.',
        code: `int MissingOptimalXor(int[] arr, int n)
{
    int xor = 0;
    for (int i = 1; i <= n; i++) xor ^= i;
    for (int i = 0; i < arr.Length; i++) xor ^= arr[i];
    return xor;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'XOR', 'Missing Number', 'Hashing'],
    updatedAt: '2026-11-28',
    createdAt: 1764202930000,
  },
  {
    id: 'dsa-arr-09',
    title: '09. [Array] Two Sum: Brute O(n²) -> Sort+2Ptr O(n log n) -> HashMap O(n)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Nested pairs `O(n²)` -> Manual Sort + Two Pointers `O(n²/n log n)` -> Single-Pass `Dictionary` `O(n)`.',
    theoryDefinition:
      'Two Sum locates indices i != j with arr[i] + arr[j] == target, evolving from O(n²) pairwise search to O(n) Dictionary complement lookup.',
    hinglishContent:
      'Pehle Brute (`O(n²)`), phir Value+Index pair sort karke Two Pointers (Intermediate), aur sabse fast `Dictionary` complement check `need = target - arr[i]` (`O(n)` time!).',
    englishInterview:
      'In an interview, explain: "Brute force checks all pairs in O(n²), sorting value-index pairs with two pointers takes O(n log n), and single-pass Dictionary lookup solves it in O(n) time."',
    codeExample: `// 3 approaches: Nested -> Sort+2Ptr -> HashMap`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me do nested `for` loops chalakar har `(i, j)` pair (`j > i`) ka sum `target` se match karte hain.',
        code: `(int, int) TwoSumBrute(int[] arr, int target)
{
    for (int i = 0; i < arr.Length; i++)
        for (int j = i + 1; j < arr.Length; j++)
            if (arr[i] + arr[j] == target) return (i, j);
    return (-1, -1);
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n log n) · Space: O(n)',
        explanation:
          'Intermediate me `(value, originalIndex)` pairs ko sort karke `left = 0, right = n - 1` Two Pointers chalate hain: sum chhota ho toh `left++`, bada ho toh `right--`.',
        code: `(int, int) TwoSumTwoPointers((int val, int idx)[] sortedPairs, int target)
{
    int l = 0, r = sortedPairs.Length - 1;
    while (l < r)
    {
        int sum = sortedPairs[l].val + sortedPairs[r].val;
        if (sum == target) return (sortedPairs[l].idx, sortedPairs[r].idx);
        if (sum < target) l++;
        else r--;
    }
    return (-1, -1);
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal HashMap (`Dictionary`) me har `arr[i]` par `need = target - arr[i]` check karo; milte hi `(prevIdx, i)` return kar do — single pass `O(n)`!',
        code: `(int, int) TwoSumOptimal(int[] arr, int target)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < arr.Length; i++)
    {
        int need = target - arr[i];
        if (seen.TryGetValue(need, out int prevIdx))
            return (prevIdx, i);
        if (!seen.ContainsKey(arr[i]))
            seen[arr[i]] = i;
    }
    return (-1, -1);
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Two Sum', 'HashMap', 'Two Pointers'],
    updatedAt: '2026-11-28',
    createdAt: 1764202920000,
  },
  {
    id: 'dsa-arr-10',
    title: '10. [Array] Sort 0s, 1s, 2s (Manual Sort -> Counting -> Dutch National Flag)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Bubble/Selection `O(n²)` -> 2-pass Counting `O(2n)` -> Optimal 3-Pointer Dutch National Flag single pass `O(n), O(1)`.',
    theoryDefinition:
      'Sorting {0, 1, 2} evolves from generic O(n²) comparison sorting to 2-pass counting O(2n) to Dijkstra’s single-pass 3-pointer Dutch National Flag partition.',
    hinglishContent:
      'Brute: normal sort (`O(n²)`). Intermediate: `c0, c1, c2` count karke overwrite (`2 passes`). Optimal: `low, mid, high` pointers se 1 hi pass me partition!',
    englishInterview:
      'In an interview, explain: "Generic sorting is suboptimal here; 2-pass counting reaches O(2n), and the Dutch National Flag 3-pointer partition sorts in one O(n) pass with O(1) space."',
    codeExample: `// 3 approaches: Selection Sort -> Counting -> Dutch National Flag`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me array ki `{0,1,2}` property use kiye bina normal manual Selection Sort chalate hain.',
        code: `void Sort012Brute(int[] arr)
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
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(1)',
        explanation:
          'Intermediate me 0, 1 aur 2 ki frequency count karke second loop me pehle `c0` zeros, phir `c1` ones, phir `c2` twos likh dete hain.',
        code: `void Sort012Counting(int[] arr)
{
    int c0 = 0, c1 = 0, c2 = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        if (arr[i] == 0) c0++;
        else if (arr[i] == 1) c1++;
        else c2++;
    }
    int k = 0;
    for (int i = 0; i < c0; i++) arr[k++] = 0;
    for (int i = 0; i < c1; i++) arr[k++] = 1;
    for (int i = 0; i < c2; i++) arr[k++] = 2;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Dutch National Flag: `low=0, mid=0, high=n-1`. `0` ko `low` se swap (`low++, mid++`), `1` par `mid++`, `2` ko `high` se swap (`high--`, `mid` hold!).',
        code: `void Sort012Optimal(int[] arr)
{
    int low = 0, mid = 0, high = arr.Length - 1;
    while (mid <= high)
    {
        if (arr[mid] == 0)
        {
            int t = arr[low]; arr[low] = arr[mid]; arr[mid] = t;
            low++; mid++;
        }
        else if (arr[mid] == 1) mid++;
        else
        {
            int t = arr[mid]; arr[mid] = arr[high]; arr[high] = t;
            high--;
        }
    }
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Dutch National Flag', 'Counting', '3-Pointers'],
    updatedAt: '2026-11-28',
    createdAt: 1764202910000,
  },
  {
    id: 'dsa-arr-11',
    title: '11. [Array] Majority Element (> N/2): Nested -> HashMap -> Boyer-Moore',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Nested count `O(n²)` -> Dictionary `O(n), O(n)` -> Boyer-Moore Majority Voting `O(n), O(1)`.',
    theoryDefinition:
      'Boyer-Moore cancels pairs of distinct elements in O(n) time and O(1) space, guaranteeing the surviving candidate is the majority if one exists.',
    hinglishContent:
      'Brute me nested frequency count; Intermediate me `Dictionary`; Optimal me Boyer-Moore vote cancellation (`votes == 0` par naya candidate!).',
    englishInterview:
      'In an interview, explain: "Nested loops take O(n²) and a Dictionary takes O(n) space; Boyer-Moore finds the candidate in O(n) time and O(1) space via pairwise cancellation."',
    codeExample: `// 3 approaches: Nested -> Dictionary -> Boyer-Moore`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har `arr[i]` ke liye inner loop se uski total count nikalte hain; jiski count `> n / 2` ho wahi majority hai.',
        code: `int MajorityBrute(int[] arr)
{
    for (int i = 0; i < arr.Length; i++)
    {
        int count = 0;
        for (int j = 0; j < arr.Length; j++)
            if (arr[j] == arr[i]) count++;
        if (count > arr.Length / 2) return arr[i];
    }
    return -1;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Intermediate me `Dictionary<int, int>` me har element ki frequency store karte hain aur `count > n / 2` hote hi return kar dete hain.',
        code: `int MajorityHashMap(int[] arr)
{
    var freq = new Dictionary<int, int>();
    for (int i = 0; i < arr.Length; i++)
    {
        int count = freq.TryGetValue(arr[i], out int c) ? c + 1 : 1;
        freq[arr[i]] = count;
        if (count > arr.Length / 2) return arr[i];
    }
    return -1;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Boyer-Moore Voting: `votes == 0` par `candidate = arr[i]`; match par `votes++`, mismatch par `votes--`; second loop se `> n/2` verify karo.',
        code: `int MajorityOptimal(int[] arr)
{
    int candidate = 0, votes = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        if (votes == 0) candidate = arr[i];
        votes += (arr[i] == candidate) ? 1 : -1;
    }
    int verify = 0;
    for (int i = 0; i < arr.Length; i++)
        if (arr[i] == candidate) verify++;
    return verify > arr.Length / 2 ? candidate : -1;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Boyer-Moore', 'HashMap', 'Majority Element'],
    updatedAt: '2026-11-28',
    createdAt: 1764202900000,
  },
  {
    id: 'dsa-arr-12',
    title: '12. [Array] Maximum Subarray Sum (O(n³) -> O(n²) -> Kadane O(n))',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '3 nested loops `O(n³)` -> 2 loops running sum `O(n²)` -> Kadane’s Algorithm `O(n), O(1)`.',
    theoryDefinition:
      'Kadane’s Algorithm resets a negative running prefix sum to 0 after updating maxSum, finding the maximum contiguous subarray sum in O(n) time and O(1) space.',
    hinglishContent:
      'Sabse classic progression: 3 loops (`i, j, k`) -> 2 loops (running `sum`) -> Kadane (`currSum < 0` hone par `0` reset, negative arrays handle karne ke liye `maxSum = arr[0]`).',
    englishInterview:
      'In an interview, explain: "Brute force uses O(n³) triple loops, running sums improve to O(n²), and Kadane’s Algorithm achieves O(n) time and O(1) space by dropping negative prefixes."',
    codeExample: `// 3 approaches: O(n³) -> O(n²) -> Kadane O(n)`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n³) · Space: O(1)',
        explanation:
          'Brute Force me 3 nested loops lagte hain: `i` start, `j` end, aur `k` se `[i..j]` ka sum calculate karke max track karte hain.',
        code: `int MaxSubarrayBrute(int[] arr)
{
    int maxSum = int.MinValue;
    for (int i = 0; i < arr.Length; i++)
        for (int j = i; j < arr.Length; j++)
        {
            int sum = 0;
            for (int k = i; k <= j; k++) sum += arr[k];
            if (sum > maxSum) maxSum = sum;
        }
    return maxSum;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Intermediate me 3rd loop `k` hata dete hain kyunki `j` badhne par bas pichle `sum` me `arr[j]` add karna kaafi hota hai.',
        code: `int MaxSubarrayBetter(int[] arr)
{
    int maxSum = int.MinValue;
    for (int i = 0; i < arr.Length; i++)
    {
        int sum = 0;
        for (int j = i; j < arr.Length; j++)
        {
            sum += arr[j];
            if (sum > maxSum) maxSum = sum;
        }
    }
    return maxSum;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal Kadane’s Algorithm: `currSum += arr[i]`; pehle `maxSum` update karo, phir agar `currSum < 0` ho toh `currSum = 0` kar do.',
        code: `int MaxSubarrayOptimal(int[] arr)
{
    int maxSum = arr[0], currSum = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        currSum += arr[i];
        if (currSum > maxSum) maxSum = currSum;
        if (currSum < 0) currSum = 0;
    }
    return maxSum;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Kadane', 'Subarray', 'Dynamic Programming'],
    updatedAt: '2026-11-28',
    createdAt: 1764202890000,
  },
  {
    id: 'dsa-arr-13',
    title: '13. [Array] Best Time to Buy & Sell Stock (All Pairs -> Suffix Max -> Running Min)',
    course: 'DSA',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Nested pairs `O(n²)` -> Suffix Max array `O(n), O(n)` -> Optimal Running Min `O(n), O(1)`.',
    theoryDefinition:
      'Single-transaction max profit equals max(prices[i] - min(prices[0..i-1])) across all days i.',
    hinglishContent:
      'Brute me har `(buy, sell)` pair check; Intermediate me future ka `maxRight[]` array banate hain (`O(n)` space); Optimal me bas `minPrice` track karo (`O(1)` space!).',
    englishInterview:
      'In an interview, explain: "Brute force checks all pairs in O(n²), a suffix-max array takes O(n) extra space, and tracking running minPrice solves it in O(n) time and O(1) space."',
    codeExample: `// 3 approaches: Nested -> Suffix Max Array -> Running Min`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Brute Force me har buy day `i` ke liye aage ke sabhi sell days `j > i` par `prices[j] - prices[i]` check karte hain.',
        code: `int MaxProfitBrute(int[] prices)
{
    int best = 0;
    for (int i = 0; i < prices.Length; i++)
        for (int j = i + 1; j < prices.Length; j++)
            if (prices[j] - prices[i] > best)
                best = prices[j] - prices[i];
    return best;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(2n) · Space: O(n)',
        explanation:
          'Intermediate me right se left `maxRight[i]` array banate hain jo batata hai din `i` ke baad max price kya hoga, phir `maxRight[i] - prices[i]` nikalte hain.',
        code: `int MaxProfitSuffixArray(int[] prices)
{
    int n = prices.Length;
    if (n == 0) return 0;
    int[] maxRight = new int[n];
    maxRight[n - 1] = prices[n - 1];
    for (int i = n - 2; i >= 0; i--)
        maxRight[i] = prices[i] > maxRight[i + 1] ? prices[i] : maxRight[i + 1];

    int best = 0;
    for (int i = 0; i < n; i++)
        if (maxRight[i] - prices[i] > best) best = maxRight[i] - prices[i];
    return best;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(1)',
        explanation:
          'Optimal me `minPrice` track karte hain — har din `prices[i] - minPrice` check karke `best` update karte jao.',
        code: `int MaxProfitOptimal(int[] prices)
{
    int minPrice = int.MaxValue, best = 0;
    for (int i = 0; i < prices.Length; i++)
    {
        if (prices[i] < minPrice) minPrice = prices[i];
        else if (prices[i] - minPrice > best) best = prices[i] - minPrice;
    }
    return best;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Stock Profit', 'Suffix Array', 'Greedy'],
    updatedAt: '2026-11-28',
    createdAt: 1764202880000,
  },
  {
    id: 'dsa-arr-14',
    title: '14. [Array] Intersection of Two Sorted Arrays (Nested -> Binary Search -> 2 Pointers)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Nested `O(n*m)` -> Binary Search `O(n log m)` -> Optimal Two-Pointer merge `O(n + m)`.',
    theoryDefinition:
      'Sorted intersection evolves from O(n*m) nested search to O(n log m) binary search per element to O(n + m) two-pointer traversal.',
    hinglishContent:
      'Brute: `a[i]` ko `b` me linear dhoondho (`O(n*m)`). Better: `b` sorted hai toh `BinarySearch` lagao (`O(n log m)`). Optimal: dono sorted hain toh `i=0, j=0` Two Pointers chalao (`O(n+m)`).',
    englishInterview:
      'In an interview, explain: "Nested checks take O(n*m), binary searching each element of a in b takes O(n log m), and two pointers run in O(n + m) time with duplicate skipping."',
    codeExample: `// 3 approaches: Nested -> Binary Search -> Two Pointers`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n * m) · Space: O(1) extra',
        explanation:
          'Brute Force me har `a[i]` (duplicate skip karke) ko array `b` me linear loop se dhoondhte hain.',
        code: `List<int> IntersectionBrute(int[] a, int[] b)
{
    var res = new List<int>();
    for (int i = 0; i < a.Length; i++)
    {
        if (i > 0 && a[i] == a[i - 1]) continue;
        for (int j = 0; j < b.Length; j++)
            if (a[i] == b[j]) { res.Add(a[i]); break; }
    }
    return res;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n log m) · Space: O(1) extra',
        explanation:
          'Intermediate me array `b` sorted hone ka fayda uthakar linear search ki jagah manual Binary Search chalate hain.',
        code: `List<int> IntersectionBinarySearch(int[] a, int[] b)
{
    var res = new List<int>();
    for (int i = 0; i < a.Length; i++)
    {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int l = 0, r = b.Length - 1;
        while (l <= r)
        {
            int mid = l + (r - l) / 2;
            if (b[mid] == a[i]) { res.Add(a[i]); break; }
            if (b[mid] < a[i]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return res;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n + m) · Space: O(1) extra',
        explanation:
          'Optimal Two Pointers: `a[i] < b[j]` toh `i++`, `a[i] > b[j]` toh `j++`, barabar hone par unique add karke `i++, j++`.',
        code: `List<int> IntersectionOptimal(int[] a, int[] b)
{
    var res = new List<int>();
    int i = 0, j = 0;
    while (i < a.Length && j < b.Length)
    {
        if (a[i] < b[j]) i++;
        else if (a[i] > b[j]) j++;
        else
        {
            if (res.Count == 0 || res[res.Count - 1] != a[i]) res.Add(a[i]);
            i++; j++;
        }
    }
    return res;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Two Pointers', 'Binary Search', 'Intersection'],
    updatedAt: '2026-11-28',
    createdAt: 1764202870000,
  },
  {
    id: 'dsa-arr-15',
    title: '15. [Array] Subarray Sum Equals K (O(n³) -> O(n²) -> Prefix Sum + HashMap)',
    course: 'DSA',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Triple loop `O(n³)` -> Running sum `O(n²)` -> Prefix Sum + Dictionary `O(n)` negative numbers ke saath.',
    theoryDefinition:
      'Tracking prefix sum counts in a Dictionary seeded with {0: 1} counts all subarrays summing to k in O(n) time even when elements are negative.',
    hinglishContent:
      '3 loops (`O(n³)`) -> 2 loops (`O(n²)`) -> Optimal `Prefix Sum + HashMap` (`O(n)` time, negative numbers par bhi 100% accurate!).',
    englishInterview:
      'In an interview, explain: "Brute force takes O(n³) and running sums take O(n²); Prefix Sum + Dictionary seeded with {0: 1} solves it in O(n) time even with negative values."',
    codeExample: `// 3 approaches: O(n³) -> O(n²) -> Prefix Sum + HashMap`,
    approaches: [
      {
        name: 'Brute Force',
        complexity: 'Time: O(n³) · Space: O(1)',
        explanation:
          'Brute Force me 3 nested loops `(i, j, k)` lagakar har subarray ka sum nikalte hain aur `sum == k` par count badhate hain.',
        code: `int SubarraySumKBrute(int[] arr, int k)
{
    int count = 0;
    for (int i = 0; i < arr.Length; i++)
        for (int j = i; j < arr.Length; j++)
        {
            int sum = 0;
            for (int p = i; p <= j; p++) sum += arr[p];
            if (sum == k) count++;
        }
    return count;
}`,
      },
      {
        name: 'Intermediate',
        complexity: 'Time: O(n²) · Space: O(1)',
        explanation:
          'Intermediate me 3rd loop hatakar inner loop me running `sum += arr[j]` karte hain.',
        code: `int SubarraySumKBetter(int[] arr, int k)
{
    int count = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        int sum = 0;
        for (int j = i; j < arr.Length; j++)
        {
            sum += arr[j];
            if (sum == k) count++;
        }
    }
    return count;
}`,
      },
      {
        name: 'Optimal',
        complexity: 'Time: O(n) · Space: O(n)',
        explanation:
          'Optimal Prefix Sum + HashMap: `sum += arr[i]` ke baad check karo `sum - k` map me kitni baar aaya hai, aur `map[sum]` increment karo.',
        code: `int SubarraySumKOptimal(int[] arr, int k)
{
    var map = new Dictionary<int, int> { [0] = 1 };
    int sum = 0, count = 0;
    for (int i = 0; i < arr.Length; i++)
    {
        sum += arr[i];
        if (map.TryGetValue(sum - k, out int hits)) count += hits;
        map[sum] = map.TryGetValue(sum, out int c) ? c + 1 : 1;
    }
    return count;
}`,
      },
    ],
    tags: ['DSA', 'Array', 'Prefix Sum', 'HashMap', 'Subarray Sum K'],
    updatedAt: '2026-11-28',
    createdAt: 1764202860000,
  },
];
