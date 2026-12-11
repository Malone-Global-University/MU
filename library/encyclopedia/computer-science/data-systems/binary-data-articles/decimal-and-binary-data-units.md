---
title: Decimal and Binary Data Units
subtitle: Understanding Kilobytes, Kibibytes, and Digital Storage Measurement
uuid: d4724caf-591b-44b8-8977-fa265e60bb1b
type: article
layout: sidebar
status: completed
uploaded_date: "2026-12-11"
updated_date: "2026-12-11"
tags:
  - computer science
  - data systems
  - binary data
  - bytes
  - decimal prefixes
  - binary prefixes
  - digital storage
---

## Definition and Scope

A computer user purchases a solid-state drive advertised as having one terabyte of storage. After installing the drive, the operating system reports a capacity of approximately 931 gigabytes. The user may reasonably wonder why nearly seventy gigabytes appear to be missing. In many cases, the first part of the explanation is not a defect in the drive, a hidden file, or the space occupied by the operating system. It is a difference between two conventions for measuring the same quantity of digital data.

The decimal convention uses multiples of one thousand. A kilobyte contains 1,000 bytes, a megabyte contains 1,000,000 bytes, and a gigabyte contains 1,000,000,000 bytes. The binary convention uses multiples of 1,024. A kibibyte contains 1,024 bytes, a mebibyte contains 1,048,576 bytes, and a gibibyte contains 1,073,741,824 bytes. Both conventions measure bytes; they differ in the magnitude of their units.

The distinction is especially important because the terms kilobyte, megabyte, and gigabyte were historically used in computing for both conventions. Modern standards distinguish them, but familiar abbreviations in software interfaces, technical manuals, and programming languages sometimes retain their older binary meanings. A technically accurate interpretation therefore requires more than recognizing a familiar abbreviation. It requires knowing the multiplier that the abbreviation represents.

This is the twenty-first Level 5 specialist article in the [Binary Data Sub-Articles](index.html) directory of the MGU Encyclopedia. It extends the measurement principles introduced in [Bits, Bytes, Words, and Size Units](bits-bytes-words-and-size-units.html), concentrating on the history, mathematical structure, practical interpretation, and implementation of decimal and binary units. The engineering costs of representing and transmitting binary payloads are treated separately in [Binary Payload Size, Throughput, and Efficiency](binary-payload-size-throughput-and-efficiency.html).

## The Byte as a Common Unit of Measurement

In contemporary general-purpose computing, a byte is a group of eight bits. Each bit has two possible values, giving an eight-bit byte 256 possible bit patterns. The byte is used to describe the length of files, the capacity of storage devices, the size of memory regions, and the amount of data exchanged between programs. In historical contexts where byte width was not necessarily eight bits, the term octet specifies an eight-bit group unambiguously.

A byte measures a quantity of representation, not the meaning of the data represented. A 1,000-byte file might contain a portion of an image, text encoded in UTF-8, numerical measurements, or machine instructions. A thousand bytes remain a thousand bytes regardless of their interpretation. A text character, for instance, need not occupy exactly one byte.

Expressing every digital quantity directly in bytes is practical for small values but cumbersome for larger ones. Describing a disk as containing 2,000,000,000,000 bytes is precise, yet describing it as a 2 TB disk is more convenient. Prefixes provide a standardized means of scaling the numerical representation without changing the underlying quantity.

The uppercase symbol `B` denotes bytes. The word `bit`, or the commonly used lowercase `b`, distinguishes bits from bytes. Eight bits make one byte in the systems considered here. This distinction is independent of the choice between decimal and binary prefixes.

## Decimal Data Units

The International System of Units (SI) uses prefixes that denote exact powers of ten. Kilo denotes 10³, mega denotes 10⁶, and giga denotes 10⁹. These meanings do not change when the prefixes are attached to a unit of digital information instead of a physical measurement. A kilometer contains one thousand meters, and a kilobyte contains one thousand bytes under the same prefix convention. The byte itself is not an SI base unit; the relevant principle is the use of SI prefixes with it. [1]

Each successive positive large-scale prefix in the computing sequence represents a factor of one thousand. A megabyte is one thousand kilobytes, a gigabyte is one thousand megabytes, and a terabyte is one thousand gigabytes. The standardized symbol for kilo is lowercase `k`, so `kB` is preferable to the widespread `KB` when expressing decimal kilobytes.

Decimal units are particularly convenient in product specifications, commercial storage accounting, telecommunications, and financial calculations involving storage capacity. A cloud-storage contract that charges a price per decimal gigabyte, for example, can be reconciled by dividing the measured byte count by exactly one billion, subject to the provider's documented billing rules.

The large decimal prefixes were extended in November 2022 when the General Conference on Weights and Measures adopted ronna (10²⁷) and quetta (10³⁰), together with their small-scale counterparts. These additional prefixes make it possible to describe larger quantities without inventing informal names. [2]

## Binary Data Units

Binary multiples follow a different mathematical progression. Because 2¹⁰ equals 1,024, each successive large-scale binary prefix multiplies the previous unit by 1,024. The names kibi, mebi, gibi, and tebi identify binary multiples close in magnitude to kilo, mega, giga, and tera.

A kibibyte is therefore 2¹⁰ bytes, a mebibyte is 2²⁰ bytes, and a gibibyte is 2³⁰ bytes. The symbol `i` in KiB, MiB, and GiB signals that the prefix belongs to the binary family. Note the capital `K` in `KiB`, in contrast to the lowercase `k` of decimal `kB`.

The binary convention is useful when quantities originate in address spaces, memory arrays, page sizes, buffers, or other structures naturally organized around powers of two. A hypothetical byte-addressable memory region with ten independent address bits has 2¹⁰ possible byte addresses, corresponding to 1 KiB. With twenty address bits, it has 2²⁰ possible addresses, or 1 MiB, provided that all those addresses identify distinct bytes and none are excluded from the region.

This relationship does not imply that every file or every memory allocation must have a power-of-two length. A file containing 1,037 bytes is perfectly valid. The binary convention simply supplies measurement units that are useful when a power-of-two relationship exists.

## Historical Origins and International Standardization

Early computer systems frequently organized memory around binary addressing. When a memory device held 1,024 addressable locations, engineers could conveniently describe its capacity as one K rather than reciting the full number. The difference between one thousand and 1,024 was small, and practitioners working within a shared technical environment often understood which interpretation was intended.

As computers became commercial products and storage capacities grew, this shorthand increasingly conflicted with decimal measurement practices. A memory specification and a disk specification could both use the abbreviation MB while denoting different numbers of bytes. At the gigabyte and terabyte scales, the resulting discrepancy was no longer negligible. A reader could not reliably determine the exact quantity from the abbreviation alone.

In December 1998, the International Electrotechnical Commission (IEC) approved distinct names and symbols for binary multiples, as documented by the United States National Institute of Standards and Technology (NIST). The new terminology separated the binary meaning from the established decimal prefixes. Rather than redefining kilo, it introduced kibi; rather than giving mega two incompatible meanings, it introduced mebi. [3]

The standardization effort did not change how much data existing hardware could hold. It changed how that capacity could be described unambiguously. A historical memory device formerly described as holding 64 KB in the binary sense could be identified as a 64 KiB device without modifying its hardware.

The modern international specification is IEC 80000-13, Quantities and units — Part 13: Information science and technology. Its 2025 edition extends the binary prefix sequence with robi and quebi, corresponding to 2⁹⁰ and 2¹⁰⁰. The BIPM's SI Brochure revision history also records the 2025 binary-prefix update. [4][5]

Standards adoption is not the same as universal implementation. Existing interfaces and documentation may retain traditional labels for compatibility or familiarity. The correct response to ambiguous legacy notation is to establish the underlying multiplier, rather than to assume every appearance of KB or GB follows one convention.

## Complete Decimal and Binary Prefix Comparison

The following table compares the standardized positive large-scale prefixes used to express byte quantities. All multipliers are exact, including the largest units, even though such capacities may be far beyond the requirements of ordinary computing systems.

| Decimal unit | Decimal bytes | Binary unit | Binary bytes |
|---|---:|---|---:|
| Byte (B) | 1 | Byte (B) | 1 |
| Kilobyte (kB) | 1,000 | Kibibyte (KiB) | 1,024 |
| Megabyte (MB) | 1,000,000 | Mebibyte (MiB) | 1,048,576 |
| Gigabyte (GB) | 1,000,000,000 | Gibibyte (GiB) | 1,073,741,824 |
| Terabyte (TB) | 1,000,000,000,000 | Tebibyte (TiB) | 1,099,511,627,776 |
| Petabyte (PB) | 1,000,000,000,000,000 | Pebibyte (PiB) | 1,125,899,906,842,624 |
| Exabyte (EB) | 1,000,000,000,000,000,000 | Exbibyte (EiB) | 1,152,921,504,606,846,976 |
| Zettabyte (ZB) | 1,000,000,000,000,000,000,000 | Zebibyte (ZiB) | 1,180,591,620,717,411,303,424 |
| Yottabyte (YB) | 1,000,000,000,000,000,000,000,000 | Yobibyte (YiB) | 1,208,925,819,614,629,174,706,176 |
| Ronnabyte (RB) | 1,000,000,000,000,000,000,000,000,000 | Robibyte (RiB) | 1,237,940,039,285,380,274,899,124,224 |
| Quettabyte (QB) | 1,000,000,000,000,000,000,000,000,000,000 | Quebibyte (QiB) | 1,267,650,600,228,229,401,496,703,205,376 |

The unprefixed byte is common to both systems. A binary byte is not a different type of byte from a decimal byte. Only the multiplier changes. The corresponding decimal and binary names are paired because their magnitudes are relatively close, not because their values are interchangeable.

For quantities smaller than one kilobyte, expressing the measurement directly in bytes is often the clearest choice. Fractional multiples, such as 0.5 kB or 0.5 KiB, are also meaningful: they correspond to 500 and 512 bytes respectively. A fractional byte count obtained through unit conversion may be meaningful as a mathematical result or average, but it cannot represent the exact byte length of an ordinary byte-addressed file.

## Mathematical Principles of Unit Conversion

Let `n` identify the position of a prefix in the large-scale sequence, beginning with kilo or kibi at `n = 1`. The exact decimal multiplier is `1000^n = 10^(3n)`. The exact binary multiplier is `1024^n = 2^(10n)`.

The general conversion procedure is to convert the source quantity to bytes and then divide by the target unit's multiplier:

```text
bytes = source_quantity × source_multiplier
target_quantity = bytes ÷ target_multiplier
```

For example, converting 5 MB to MiB requires multiplying 5 by 1,000,000 and dividing the result by 1,048,576. The original file contains 5,000,000 bytes, corresponding to approximately 4.768371582 MiB.

The reverse conversion follows the same procedure. A file containing exactly 5 MiB occupies 5,242,880 bytes, which is exactly 5.24288 MB. Neither calculation changes the actual file size.

When both units occupy the same position in the prefix sequence, conversion can also use the ratio of the two multipliers:

```text
decimal to binary: multiply by (1000 / 1024)^n
binary to decimal: multiply by (1024 / 1000)^n
```

A conversion between unlike scales, such as TB to MiB, should use their individual multipliers instead of assuming the same exponent. A universal conversion engine can handle all such combinations by following the byte-intermediate method.

Unit conversion should not be confused with numeral-system conversion. The expressions `1024` in decimal and `10000000000` in binary represent the same integer. By contrast, 1.024 kB and 1 KiB describe the same quantity using different measurement scales. A quantity expressed in KiB can still be written using ordinary decimal digits.

## Why the Difference Increases at Larger Scales

One kibibyte exceeds one kilobyte by 24 bytes. Relative to the decimal unit, that is a difference of 2.4 percent. At the next scale, the binary unit is not merely another 2.4 percent larger than its decimal counterpart in absolute terms. The multiplier ratio compounds because both systems advance through successive powers.

The relative excess of a binary unit over its decimal counterpart is calculated as follows:

```text
binary excess (%) = ((1024 / 1000)^n - 1) × 100
```

A separate question is how much smaller the numerical reading becomes when a fixed decimal quantity is expressed in the corresponding binary unit. That calculation uses a different denominator:

```text
numerical reading reduction (%) = (1 - (1000 / 1024)^n) × 100
```

| Unit pair | Binary unit larger by | Numerical reduction from decimal to binary |
|---|---:|---:|
| kB / KiB | 2.40% | 2.34% |
| MB / MiB | 4.86% | 4.63% |
| GB / GiB | 7.37% | 6.87% |
| TB / TiB | 9.95% | 9.05% |
| PB / PiB | 12.59% | 11.18% |
| EB / EiB | 15.29% | 13.26% |
| ZB / ZiB | 18.06% | 15.30% |
| YB / YiB | 20.89% | 17.28% |
| RB / RiB | 23.79% | 19.22% |
| QB / QiB | 26.77% | 21.11% |

At the terabyte scale, one TiB is approximately 9.95 percent larger than one TB. However, expressing 1 TB in TiB reduces the numerical reading by approximately 9.05 percent. These figures are not contradictory: the two percentages are measured against different reference quantities. Engineering comparisons must identify the denominator before reporting a percentage difference.

## Storage Devices and Advertised Capacity

Commercial hard drives and solid-state drives commonly advertise capacity using decimal prefixes. A device specified as 1 TB represents a nominal capacity of one trillion bytes. If software presents that same quantity using binary units, the numerical reading becomes approximately 931.3226 GiB or 0.9094947 TiB.

| Nominal capacity | Exact nominal bytes | Equivalent GiB | Equivalent TiB |
|---|---:|---:|---:|
| 500 GB | 500,000,000,000 | 465.6613 | 0.454747 |
| 1 TB | 1,000,000,000,000 | 931.3226 | 0.909495 |
| 2 TB | 2,000,000,000,000 | 1,862.6451 | 1.818989 |
| 4 TB | 4,000,000,000,000 | 3,725.2903 | 3.637979 |
| 8 TB | 8,000,000,000,000 | 7,450.5806 | 7.275958 |
| 16 TB | 16,000,000,000,000 | 14,901.1612 | 14.551915 |

These examples are idealized conversions of nominal capacities, not measurements of particular products. A physical device may expose a slightly different exact byte count, and a formatted volume can have less usable space than the device exposes. The partition table, filesystem metadata, recovery partitions, and other reserved regions may affect the capacity available to applications. SSD internal spare capacity may also differ from host-addressable capacity.

To investigate an apparent shortfall, first determine the exact number of bytes exposed by the device. Next establish the display convention. Finally distinguish whole-device capacity, partition capacity, volume capacity, and free space. Conflating these separate measurement boundaries can make normal differences look like defects.

## Operating System and File Manager Conventions

A file manager is a presentation layer over measurements supplied by a filesystem or operating system. Its choice of display units can vary independently of how data is actually stored. A program can display a byte count in decimal, binary, or both without affecting the underlying file.

Windows File Explorer has traditionally used binary scaling with familiar decimal-looking labels such as KB or GB in many size displays. The precise presentation depends on the interface, and a rounded list-view value should not be taken as an exact measurement. Where available, the file's Properties dialog or a programmatic file-length query can provide the byte count. [6]

Apple's storage-capacity documentation describes decimal product capacities and explains the distinction from binary conventions used by some software. [7] GNU command-line utilities expose the distinction through options: for example, `ls -lh` uses powers of 1,024 for human-readable sizes, whereas `ls -l --si` uses powers of 1,000. These are GNU-specific options and should not be assumed to behave identically in every Unix implementation. [8]

An illustrative file containing 1,048,576 bytes might therefore be presented as 1 MiB, 1.048576 MB, or a historically labeled 1 MB. The raw length is the reliable point of reconciliation.

## Memory, Address Spaces, and Allocation

Binary units are particularly useful when documenting hardware and software structures whose dimensions are defined by powers of two. A hypothetical cache containing 32 KiB of data capacity holds 32 × 1,024 = 32,768 bytes. A 4 KiB memory page contains 4,096 bytes. A 16 GiB memory capacity corresponds to 17,179,869,184 bytes.

These are illustrative architectural quantities, not universal specifications for caches, pages, or memory modules. Hardware products and operating systems can use other sizes, and the amount available to a process may be less than installed physical memory. Processor register width, address width, and implemented physical address range are separate characteristics.

The term size also requires a measurement boundary. An uncompressed file containing 1,000 bytes may occupy an entire 4,096-byte allocation unit on a simplified filesystem. The logical file size is 1 kB, while its illustrative allocated space is 4 KiB, excluding other overhead. Actual filesystems may support resident data, sparse files, compression, deduplication, or other arrangements that invalidate a simple allocation-rounding rule.

Thus decimal versus binary conversion does not by itself explain every difference between file length and storage consumption. It must be considered alongside the mechanism responsible for allocating the space.

## Bits, Bytes, and Data Transfer Rates

Capacity measures a quantity of data; a transfer rate measures a quantity per unit of time. These concepts can use either prefix family, but must not be confused. A rate of 100 Mbit/s means 100,000,000 bits per second under the decimal convention. Assuming eight bits per byte, this is equivalent to 12,500,000 B/s, 12.5 MB/s, or approximately 11.9209 MiB/s.

If a file is exactly 1 GiB, it contains 1,073,741,824 bytes. Transferring it at a constant effective payload rate of 100 Mbit/s requires approximately 85.90 seconds. A nominal physical link rate of 100 Mbit/s does not guarantee that payload rate: protocol overhead, contention, retransmission, and storage or processing bottlenecks can increase the actual time.

A mistaken interpretation of Mbit/s as MB/s causes an eightfold error before any decimal-binary discrepancy is considered. For deeper treatment of payload boundaries and measured throughput, see [Binary Payload Size, Throughput, and Efficiency](binary-payload-size-throughput-and-efficiency.html).

## Programming Languages and PowerShell

Unit abbreviations appearing in programming syntax do not necessarily have the same semantics as labels in standardized technical prose. PowerShell's numeric multiplier suffixes are an important example. Microsoft documents `kb`, `mb`, `gb`, `tb`, and `pb` as multipliers based on successive powers of 1,024. They are case-insensitive in PowerShell syntax. [9]

```powershell
1KB       # 1024
1MB       # 1048576
1GB       # 1073741824
1TB       # 1099511627776
```

A PowerShell expression such as `1GB` consequently represents the integer number of bytes in one gibibyte, not one decimal gigabyte. When generating a storage report, the output label should reflect the calculation that was actually performed.

The following example obtains an exact logical file length and calculates both decimal and binary representations. Replace the illustrative path with a real file before running it.

```powershell
$bytes = (Get-Item -LiteralPath 'C:\Data\example.bin').Length

[pscustomobject]@{
    size_bytes = $bytes
    size_MB    = [math]::Round($bytes / 1000000, 6)
    size_MiB   = [math]::Round($bytes / 1MB, 6)
}
```

The first field is the authoritative file length. The other two fields are rounded presentation values. A downstream program should use `size_bytes` for aggregation, validation, or exact reconciliation rather than reconstructing a byte count from either rounded field.

## Exact Arithmetic and Conversion Software

A simple converter can calculate a displayed size by multiplying an input by a unit factor and dividing by the output factor. For ordinary file sizes, floating-point arithmetic often provides adequate display precision. For an engineering tool that supports very large units, however, the exactness of integer inputs becomes important.

JavaScript's `Number` type cannot distinguish every successive integer beyond 2⁵³ − 1 (9,007,199,254,740,991). [10] A byte converter that first parses a larger integer into a `Number` can lose information before performing any unit conversion. Converting the resulting rounded value to `BigInt` does not restore the missing digits.

```javascript
const bytes = BigInt("9007199254740993");
const oneMiB = 1024n ** 2n;
const whole = bytes / oneMiB;
const remainder = bytes % oneMiB;

console.log(whole.toString());     // 8589934592
console.log(remainder.toString()); // 1
```

JavaScript's `BigInt` supports integer arithmetic at magnitudes beyond the safe integer range of `Number`. Division of two `BigInt` values truncates toward zero, so a quotient and remainder must be retained when a fractional result is necessary. [11]

A converter that accepts a fractional input such as 1.25 GiB can represent the input as the rational number 125/100. Multiplying the numerator by the exact GiB multiplier and retaining the denominator produces a precise intermediate value. Formatting the result to a chosen number of decimal places is then a separate operation. The software should state whether the displayed value is exact or rounded.

For byte-count conversions, all supported multipliers can be defined as integers. A robust implementation rejects invalid input, controls excessive input length and exponent size, treats negative quantities as invalid for ordinary capacity calculations, and distinguishes a mathematical fractional byte result from an actual integral file length. Scientific notation can be supported by parsing its exponent explicitly rather than passing the input through a floating-point representation first.

## Database Storage, Registries, and Reporting

A data inventory may contain thousands or millions of file measurements. If each file is rounded to two decimal places in MB before the measurements are added, the resulting aggregate can differ from the total obtained by adding the original byte counts. Many small files could even be displayed as zero individually despite occupying significant space collectively.

For this reason, an ordinary file registry should store exact integer byte counts. Decimal and binary representations should be derived when displaying reports, dashboards, or exports. A field named `size_bytes` is preferable to an ambiguous field named `size` whose unit depends on undocumented application behavior.

For a SQLite-backed inventory, a possible schema is:

```sql
CREATE TABLE file_inventory (
    file_id INTEGER PRIMARY KEY,
    relative_path TEXT NOT NULL UNIQUE,
    size_bytes INTEGER NOT NULL
        CHECK (typeof(size_bytes) = 'integer' AND size_bytes >= 0)
);
```

SQLite stores integer values within the signed 64-bit range, whose maximum is 9,223,372,036,854,775,807. [12] This is sufficient for ordinary individual files and many inventories, but not for arbitrary quantities expressed in the largest standardized units. An aggregate can also overflow even when each individual measurement is valid. Systems expecting such values need a deliberate larger-integer representation and compatible arithmetic, rather than relying on implicit floating-point conversion.

The same principle applies to CSV and JSON interchange. Preserve exact digits, specify the unit in the field name or schema, and ensure that the receiving application does not silently coerce a large integer into a floating-point approximation. CSV is textual, but spreadsheet software may interpret long digit sequences as numbers and lose precision. Large counts can be exchanged as decimal strings under an explicit schema when needed.

## Worked Conversion Examples

### Example 1: Converting a small file

A configuration file contains exactly 2,560 bytes. Divide by 1,000 to obtain 2.56 kB, or by 1,024 to obtain 2.5 KiB. The two displays are exact and describe the same file.

### Example 2: Converting a memory allocation

A buffer is configured to hold 256 MiB. Its capacity in bytes is 256 × 1,048,576 = 268,435,456 B. Expressed in decimal units, it holds 268.435456 MB. A limit of 256 MB instead would permit only 256,000,000 bytes, a difference of 12,435,456 bytes.

### Example 3: Comparing storage procurement quantities

An organization purchases ten devices advertised as 4 TB each. Their combined nominal capacity is 40 TB, or 40,000,000,000,000 bytes. Expressed in binary units, the total is approximately 36.379788 TiB. This is the sum of nominal device capacities, not a prediction of usable capacity after redundancy, partitions, formatting, or reserved storage.

### Example 4: Aggregating file registry measurements

Three files contain 1,000 bytes, 1,024 bytes, and 1,048,576 bytes. Their total length is 1,050,600 bytes. That total equals 1.0506 MB or approximately 1.001930 MiB. Adding the raw byte counts before conversion preserves the exact aggregate; converting rounded values independently may not.

### Example 5: Reading a threshold in a software configuration

An upload system declares a maximum size of 10 MB. Under the decimal convention the limit is 10,000,000 bytes. If the implementation instead uses a binary multiplier, the actual limit may be 10,485,760 bytes (10 MiB). A file with a length of 10,300,000 bytes would exceed the first threshold but fit within the second. The documentation and implementation must agree, because the difference affects whether the file is accepted.

## Interactive Byte Converter

The MGU Built Utilities Interactive Byte Converter provides a practical environment for comparing these conventions. A reader can enter a quantity and select its source unit, then observe the equivalent byte count and corresponding decimal and binary representations. The utility is useful for checking manual calculations and investigating the increasing difference between prefix families.

A useful first experiment is to enter 1 kB and compare the resulting value in KiB. Repeat the procedure for 1 MB, 1 GB, and 1 TB, keeping the numerical input fixed while moving through the scale. Observe that the binary numerical reading becomes progressively smaller relative to the decimal input, even though every conversion preserves the original byte quantity.

A second experiment reverses the direction: enter 1 KiB, 1 MiB, and 1 GiB, and compare their decimal equivalents. The numerical readings grow because each binary unit contains more bytes than the corresponding decimal unit.

When investigating a real file or device, enter its exact byte count rather than copying a rounded value from a file manager. If the software supports adjustable output precision, compare several precision settings. The displayed digits may change, but the underlying quantity should remain invariant. The original utility's supported prefix range need not include every newly standardized prefix described in this article.

## Engineering Interpretation and Reporting Practices

The central requirement of reliable data measurement is to make both the unit and the measurement boundary explicit. A report should identify whether a value represents logical data, allocated storage, physical capacity, available capacity, or an amount transmitted. A rate must also specify the time unit and the layer at which data was measured.

Use decimal SI prefixes when multiplying or dividing by powers of 1,000, and IEC binary prefixes when multiplying or dividing by powers of 1,024. Where older software uses ambiguous labels, document the multiplier that its implementation actually applies. Do not retroactively reinterpret a legacy specification without evidence.

For systems that manage files, storage inventories, or data transfers, retain exact byte counts wherever practical. Convert only at the presentation boundary, make rounding policies explicit, and use sufficiently wide arithmetic for the expected range. Testing a conversion implementation should include zero, exact unit boundaries, values immediately above and below those boundaries, fractional inputs, very large integers, and invalid values. A conversion should preserve the underlying quantity before any display rounding.

The distinction between kilobytes and kibibytes may appear to be a small terminological detail, but it expresses a larger engineering principle: a numerical measurement is meaningful only when the unit and its interpretation are known. Two systems can describe the same quantity with different numbers, and two systems can display the same number while referring to different quantities. Recognizing which situation applies is fundamental to accurate digital measurement.

## Related Encyclopedia Topics

- [Binary Data Sub-Articles](index.html) — Specialist directory for the Binary Data unit.
- [Bits, Bytes, Words, and Size Units](bits-bytes-words-and-size-units.html) — Foundational units and architectural widths.
- [Binary Place Values and Number Conversion](binary-place-values-and-conversions.html) — Positional notation and base conversion.
- [Binary Data in Memory, Storage, and Transmission](binary-data-in-memory-storage-and-transmission.html) — Data movement and representation across computing environments.
- [Binary Payload Size, Throughput, and Efficiency](binary-payload-size-throughput-and-efficiency.html) — Measurement boundaries, overhead, and performance engineering.

## Technical References and Further Reading

1. International Bureau of Weights and Measures (BIPM). [SI Prefixes](https://www.bipm.org/en/measurement-units/si-prefixes). Authoritative decimal prefix names, symbols, and multipliers.
2. General Conference on Weights and Measures (CGPM). [Resolution 3 of the 27th CGPM (2022)](https://www.bipm.org/en/-/resolution-cgpm-27-3). Extension of the SI prefix range.
3. National Institute of Standards and Technology (NIST). [Prefixes for Binary Multiples](https://pml.nist.gov/cuu/Units/binary.html). Historical account of the IEC's December 1998 decision and the original binary prefix conventions.
4. International Electrotechnical Commission (IEC). [IEC 80000-13:2025 — Quantities and Units — Part 13: Information Science and Technology](https://webstore.iec.ch/en/publication/87379). Standard for quantities and units in information science and technology.
5. BIPM. [The International System of Units (SI), 9th Edition](https://www.bipm.org/en/si-brochure-9). SI prefix rules and binary prefix update in the edition's revision history.
6. Microsoft Learn Q&A. [Can File Explorer show file sizes in bytes instead of kb?](https://learn.microsoft.com/en-us/questions/5956979/can-file-explorer-show-file-sizes-in-bytes-instead). Community support discussion of Windows file-size presentation and exact byte counts; not a normative specification.
7. Apple Support. [How Storage Capacity Is Measured on Apple Devices](https://support.apple.com/en-gb/102119). Decimal and binary capacity conventions in product descriptions and software.
8. GNU Project. [GNU Coreutils Manual](https://www.gnu.org/software/coreutils/manual/coreutils.html). Human-readable sizes and the `--si` option; consult the documentation for the installed version.
9. Microsoft Learn. [About Numeric Literals — PowerShell](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_numeric_literals). Binary numeric multiplier suffixes.
10. MDN Web Docs. [Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER). JavaScript safe integer limits.
11. MDN Web Docs. [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt). Arbitrary-magnitude integer arithmetic and division semantics.
12. SQLite. [Floating Point Numbers](https://www.sqlite.org/floatingpoint.html). Exact signed 64-bit integer range and floating-point representation limitations.
