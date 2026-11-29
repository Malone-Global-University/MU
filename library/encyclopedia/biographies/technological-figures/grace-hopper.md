---
title: Grace Hopper
description: American mathematician, computer programming pioneer, compiler developer, and United States Navy rear admiral.
type: biography
---

# Grace Hopper

**Grace Brewster Murray Hopper** (December 9, 1906 – January 1, 1992), professionally known as **Grace Murray Hopper** or **Grace Hopper**, was an American mathematician, computer programming pioneer, and United States Navy rear admiral. Her career connected the development of large electromechanical calculating machines during the Second World War with the emergence of commercial electronic computers, automatic programming systems, machine-independent programming languages, and institutional software standards.

Hopper served in the Harvard Computation Laboratory, where she programmed the Harvard Mark I and contributed to its technical documentation. After entering the commercial computer industry in 1949, she helped develop the A-0 automatic programming system for UNIVAC computers and directed work on FLOW-MATIC, an early programming language designed around English-language expressions and business data processing. FLOW-MATIC became an important influence on COBOL, a language developed collaboratively by representatives of government and industry beginning in 1959.

Hopper subsequently directed naval programming-language standardization efforts and advocated the systematic testing of compiler implementations. She retired from naval service in 1986 at the rank of rear admiral (lower half), aged 79. Her contributions extended beyond particular programs or languages: she helped establish the conception of software as reusable intellectual work that could be developed, documented, tested, and maintained independently of individual pieces of computing hardware. She received the National Medal of Technology in 1991 and the Presidential Medal of Freedom posthumously in 2016. [1–4]

## Biographical information

| Category | Details |
|---|---|
| Birth name | Grace Brewster Murray |
| Professional name | Grace Murray Hopper |
| Born | December 9, 1906 |
| Birthplace | New York City, New York, United States |
| Died | January 1, 1992 |
| Place of death | Arlington, Virginia, United States |
| Age at death | 85 |
| Nationality | American |
| Occupations | Mathematician, programmer, computer scientist, educator, naval officer |
| Fields | Automatic programming, compiler development, programming languages, data processing, software standardization |
| Education | Vassar College; Yale University |
| Doctoral supervisor | Øystein Ore |
| Doctoral dissertation | *New Types of Irreducibility Criteria* (1934) |
| Principal institutions | Vassar College; Harvard Computation Laboratory; Eckert-Mauchly Computer Corporation; Remington Rand; Sperry Rand; United States Navy; Digital Equipment Corporation |
| Notable systems | Harvard Mark I; A-0; A-2; FLOW-MATIC |
| Related language | COBOL |
| Final naval rank | Rear admiral (lower half) |
| Major honors | National Medal of Technology (1991); Presidential Medal of Freedom (2016, posthumous) |
| Burial place | Arlington National Cemetery, Virginia, United States |

## 1. Early life and family background

Hopper was born Grace Brewster Murray in New York City. Her parents were Walter Fletcher Murray and Mary Campbell Van Horne Murray. She grew up in a household that encouraged education and intellectual curiosity at a time when women had substantially fewer opportunities to pursue advanced scientific careers than men.

Biographical accounts frequently describe her childhood interest in mechanical objects. One familiar story concerns her disassembly of household alarm clocks to determine how they worked. Such recollections became part of her public biography and illustrate an interest in understanding mechanisms, although they should not be treated as sufficient explanations for her later professional achievements.

Her generation witnessed a transformation in the technologies of everyday life. Electrification, telephones, office calculating machines, mechanical accounting equipment, and industrial automation increasingly separated the performance of repetitive work from direct human labor. Nevertheless, computing as an independent scientific and engineering profession had not yet developed. A person who performed mathematical calculations might be described as a computer, while machines that assisted such work were generally classified as calculators or accounting machines.

Hopper entered mathematics through established educational institutions rather than through a computer science curriculum. Her subsequent career illustrates how personnel trained in older disciplines helped create the new profession of computing. [1, 5, 6]

## 2. Vassar College and mathematical education

Hopper graduated from Vassar College in 1928 after studying mathematics and physics. Vassar, founded as a women's college, provided a route into advanced academic work during an era when admission to many prestigious institutions remained restricted by gender.

Mathematics trained Hopper in the formulation of problems, the identification of relationships between quantities, and the construction of arguments whose validity did not depend on individual examples. Physics added the experience of applying mathematical relationships to observable phenomena and assessing the limitations of mathematical models.

These skills were relevant to early computing because the operation of an automatic calculator required a problem to be transformed into a finite sequence of executable actions. An equation written on a page did not tell a machine which values to retrieve, where to place intermediate results, or when to repeat a calculation. Such questions required additional work distinct from the derivation of the equation itself.

Hopper married Vincent Foster Hopper in 1930. The marriage ended in divorce in 1945, and she retained the Hopper surname throughout her subsequent professional life. In 1931 she began teaching mathematics at Vassar while continuing graduate work at Yale. She ultimately became an associate professor and remained associated with Vassar until her transition to wartime and postwar computing. [1, 5, 7]

## 3. Yale University and algebraic research

Hopper received a master's degree from Yale in 1930 and completed a doctorate in mathematics in 1934. Her doctoral work, supervised by the Norwegian mathematician Øystein Ore, concerned criteria for determining the irreducibility of polynomials. Some popular biographies describe her doctorate as a degree in mathematical physics or computer science; Yale's account of her mathematical research identifies mathematics as the degree field. [7, 8]

A polynomial is an expression formed from powers of a variable with coefficients belonging to a specified number system. A polynomial is reducible over that system if it can be expressed as a product of two polynomials of positive degree with coefficients in the same system. Otherwise, it is irreducible.

For example, consider:

```text
f(x) = x² − 9
     = (x − 3)(x + 3)
```

This polynomial is reducible over the rational numbers. In contrast:

```text
 g(x) = x² − 2
```

has no rational root and is irreducible over the rational numbers. It is reducible over the real numbers, where the factors are `(x − √2)` and `(x + √2)`. The coefficient domain is consequently an essential part of an irreducibility statement.

One established example of an irreducibility test is Eisenstein's criterion. For a polynomial with integer coefficients, it provides a sufficient condition involving a prime that divides every coefficient except the leading coefficient and whose square does not divide the constant coefficient. For `x³ + 6x + 3`, the prime 3 satisfies these conditions: it divides the coefficients 0, 6, and 3, but not the leading coefficient 1, and 9 does not divide 3. The polynomial is therefore irreducible over the rational numbers.

These examples introduce the mathematical territory of Hopper's dissertation; they are not presented as original results from that dissertation. Her research belonged to an algebraic tradition concerned with identifying general conditions under which mathematical structures possess particular properties. Although she subsequently became famous for applied computing, her academic formation was rooted in pure mathematics. [8, 9]

## 4. Teaching mathematics and the transition to wartime service

Hopper's prewar career combined teaching, research, and continuing education. During the 1941–1942 academic period she undertook further study at New York University, where she encountered the mathematical environment associated with Richard Courant. The period helped connect her earlier algebraic training with wider developments in applied mathematics.

The American entry into the Second World War in December 1941 created demand for mathematically trained personnel. Scientific research, industrial production, navigation, logistics, and engineering required extensive numerical work. Government agencies and military organizations mobilized universities and private companies to meet these requirements.

Large numerical tasks were often divided among teams of human calculators. Tables of mathematical functions might require the repeated evaluation of the same procedure at hundreds or thousands of input values. Even when each individual arithmetic operation was straightforward, the overall assignment demanded time, coordination, and independent checks.

Hopper sought to enter naval service. Her age, physical eligibility, and the wartime importance of her teaching position presented obstacles, but she obtained admission to the United States Naval Reserve in December 1943 and underwent officer training in Massachusetts. In 1944 she was assigned to the naval computation project at Harvard University.

The assignment changed the principal direction of her career. Instead of carrying out mathematics chiefly through teaching and conventional research, Hopper became responsible for translating mathematical requirements into operations on one of the most advanced calculating machines of the period. [2, 5, 7, 10]

## 5. The Harvard Mark I

The Harvard Mark I, also known as the IBM Automatic Sequence Controlled Calculator (ASCC), was a large electromechanical digital calculating machine developed through collaboration between Howard H. Aiken of Harvard University and engineers at IBM. Work began before American entry into the war, and the machine was formally presented to Harvard in August 1944.

The Mark I used decimal arithmetic and a control system driven by a punched paper tape. Its mechanisms included rotating counters, electrically controlled relays, arithmetic units, and devices for reading and recording information. Unlike later general-purpose stored-program computers, it did not normally hold its instructions in the same kind of internal read-write memory used for intermediate numerical results.

| Component | General function |
|---|---|
| Paper-tape reader | Obtained operation instructions from perforated tape |
| Constant registers | Held selected fixed numerical values |
| Storage counters | Retained numerical values and intermediate results |
| Multiplication and division unit | Performed arithmetic operations requiring dedicated mechanisms |
| Function and interpolation equipment | Assisted the evaluation of mathematical functions |
| Card and printing equipment | Supported input and output operations |

The machine occupied a long room-sized installation and required specialized personnel. Its 72 storage counters and 60 constant registers represented substantial computing resources by the standards of the early 1940s, despite being extremely limited in comparison with modern computer memory.

Hopper worked within Aiken's team alongside other mathematicians, programmers, technicians, and operators. She did not design or construct the Mark I herself. Her important contribution concerned the practical conversion of mathematical tasks into ordered machine operations and the development of procedures for using the installation effectively.

The Mark I illustrates a distinction between programmability and the stored-program principle. A machine can execute different programs by reading externally encoded sequences even if it cannot store and modify instructions as ordinary numerical data. Its historical significance is therefore not dependent on describing it as the first modern computer. [10–12]

## 6. Programming an electromechanical calculator

Programming the Mark I required a detailed understanding of how the machine represented numbers, selected operations, transferred results, and communicated with peripheral devices. Programmers needed to translate mathematical procedures into a form appropriate to the hardware rather than simply supplying a formula.

Suppose a numerical assignment requires evaluating the function `f(x) = 3x² + 2x + 1` at `x = 4`. One possible mathematical sequence is:

| Step | Operation | Result |
|---:|---|---:|
| 1 | Multiply x by x | 16 |
| 2 | Multiply the result by 3 | 48 |
| 3 | Multiply x by 2 | 8 |
| 4 | Add the two intermediate results | 56 |
| 5 | Add 1 | 57 |

A different sequence uses the equivalent expression `(3x + 2)x + 1`, reducing the number of multiplications and avoiding the need to retain separate terms. This is an elementary application of Horner's method.

```text
Input x = 4
r = 3
r = r × x + 2     → 14
r = r × x + 1     → 57
Output r
```

On early hardware, the difference between these sequences could be consequential. Arithmetic operations had different execution times, intermediate storage was scarce, and instructions had to be prepared carefully. A programmer who selected an efficient numerical procedure could reduce the physical machine time required for a large calculation.

The example is a modern pedagogical representation, not authentic Mark I instruction notation or an archival Hopper program. Its purpose is to distinguish the mathematical relationship from the executable procedure used to evaluate it.

The work also required verification. Results could be compared with known values, evaluated using an independent mathematical identity, or inspected for unexpected discontinuities. A computer's ability to repeat operations without fatigue did not guarantee the correctness of the instructions that governed those operations.

Hopper's wartime experience made these practical problems central to her subsequent interest in automatic programming. Rather than require every user to reproduce all of the machine-specific work, she sought methods for making established procedures available for repeated use. [10, 13]

## 7. Technical documentation and the Mark I manual

An important product of the Harvard Computation Laboratory was the 1946 volume *A Manual of Operation for the Automatic Sequence Controlled Calculator*. The manual was issued under the collective authorship of the laboratory staff; Hopper played a major role in its preparation and is identified as an editor or contributor in library records.

The publication documented the machine's operation for a technical audience. Its significance extended beyond its immediate users because the profession lacked an established body of instructional literature. Programmers needed explanations of component behavior, mathematical procedures, coding conventions, and methods of checking calculations.

A useful technical manual provides a bridge between a machine's engineering design and its practical operation. An engineer may understand how a circuit or mechanical counter functions, but an applications programmer needs to know which operations are available, what information each operation consumes, what result it produces, and what limitations govern its use.

Documentation also converts individual experience into organizational knowledge. If only one operator knows how to perform a particular task, that task depends on the availability of that person. A sufficiently accurate manual enables new personnel to learn the procedure, compare their work against an established reference, and identify departures from expected behavior.

Early computing installations were particularly vulnerable to the loss of such knowledge because hardware, programming methods, and maintenance practices were changing rapidly. Hopper's later emphasis on education and standardization can be understood partly in relation to the experience of operating and documenting these first-generation machines.

The manual is sometimes described as the first computer programming textbook. Its importance as an early comprehensive work is well established, but a claim of absolute priority depends on the definition of programming and on which earlier calculating-machine documents are included. [13, 14]

## 8. The Harvard Mark II and the computer bug

After the war, Hopper remained at Harvard as a research fellow. The laboratory continued work on computing machines, including the Mark II, which employed electromagnetic relays. The transition between machines reinforced an important problem: methods developed for one installation were not automatically transferable to another with a different control system or instruction format.

On September 9, 1947, personnel working with the Mark II recorded an incident involving a moth discovered in a relay. The insect was attached to a machine logbook, accompanied by a humorous annotation identifying it as an actual case of a bug. The preserved logbook is now in the Smithsonian's National Museum of American History.

The term *bug* was already used in engineering to refer to a defect or troublesome condition. The incident was amusing precisely because an established figurative expression happened to correspond to a literal insect. Available evidence does not establish that Hopper personally discovered the moth, and she did not invent the term *bug* or the practice of debugging.

Modern computing distinguishes several broad sources of system failure:

| Failure category | Example |
|---|---|
| Hardware fault | A relay fails to change state or a memory component becomes defective |
| Syntax error | An instruction violates the grammar of its programming language |
| Logic error | A valid program performs the wrong calculation |
| Data error | An input record contains invalid or inconsistent information |
| Interface error | Two components interpret an exchanged value differently |

These categories can overlap. A faulty input device may produce corrupted records that lead to apparently incorrect software behavior. A programming error may cause a system to encounter a hardware limit that would not otherwise have been reached. Diagnosis therefore requires isolating the causal mechanism rather than merely observing the visible failure.

The moth episode has become an accessible symbol of the practical origins of computer troubleshooting. Its documentary value is greatest when distinguished from the exaggerated claims that later accumulated around it. [15, 16]

## 9. Eckert-Mauchly and the commercial computer industry

In 1949, Hopper left Harvard to join the Eckert-Mauchly Computer Corporation, founded by J. Presper Eckert and John W. Mauchly. The founders had previously been associated with the development of ENIAC at the University of Pennsylvania. Their company pursued commercial applications of electronic digital computing.

The company became part of Remington Rand in 1950. Remington Rand subsequently merged with Sperry in 1955, forming Sperry Rand. These corporate changes placed Hopper's work within a growing industrial enterprise that sold computing equipment and associated services to government agencies and private organizations.

The commercial environment created different priorities from those of a specialized scientific laboratory. A government census, insurance company, or industrial corporation might need to process millions of individual records. The important operations included sorting, searching, comparing, summarizing, validating, and reproducing information in standardized reports.

Scientific computing and administrative data processing shared arithmetic and storage technologies, but their workloads differed. A scientific program might perform thousands of calculations on a comparatively small collection of numerical parameters. A payroll system might perform a modest calculation on each of hundreds of thousands of records, requiring reliable input and output facilities and carefully defined data formats.

Computing equipment was expensive, and the supply of trained programmers was limited. A vendor could increase the usefulness of its machines by reducing the specialized programming effort required for each new installation. Software tools consequently became an element of commercial competition and a means of expanding the market for computing equipment.

Hopper's program-development work responded directly to these conditions. Her team investigated how the computer itself might perform parts of the labor previously assigned to human coders. [3, 6, 17]

## 10. UNIVAC and the emergence of business data processing

UNIVAC I was an early commercially produced electronic digital computer. The United States Census Bureau received its first UNIVAC I in 1951. The installation demonstrated that electronic computing could support administrative and statistical work outside the university or military research laboratory.

Magnetic tape was central to the UNIVAC data-processing environment. It enabled the storage of large sequential collections of records and the transfer of information between computing runs. Compared with handling large volumes of individual punched cards, tape offered a different balance of storage density, throughput, and operating procedures.

A simplified business processing cycle might proceed as follows:

```text
Read the prior master file
Read the day's transaction file
Validate each transaction
Match transactions to master records
Apply authorized changes
Write the revised master file
Produce reports and exception records
```

Consider an inventory master file containing product identifiers, quantities, and unit prices. A transaction file records receipts and shipments. The program matches a transaction to the correct product, determines whether its quantity change is permitted, and writes an updated inventory record. A separate report lists transactions that failed validation.

Such a task requires more than arithmetic. It involves data organization, control over the order of records, error handling, and the definition of output. A machine equipped to perform multiplication and addition does not automatically know how to interpret a product identifier or determine whether a shipment exceeds available inventory.

Early tape-based processing generally favored sequential access: records were encountered in their stored order rather than retrieved with the flexibility of a modern database. Sorting and merging were therefore important operations in commercial computing. The programming languages that emerged in this environment reflected the centrality of files, records, and repetitive processing.

Hopper's work on UNIVAC helped establish tools suited to these administrative tasks and to the organizations that needed to perform them repeatedly. [17–19]

## 11. Automatic programming and the A-0 system

Between 1951 and 1952, Hopper developed an automatic programming system known as A-0, working in the UNIVAC environment. It was among the earliest attempts to make a computer assemble executable programs from previously prepared routines. In her 1952 paper *The Education of a Computer*, she discussed the development of automatic coding and the use of libraries of computational procedures. [20, 21]

A subroutine is a reusable sequence of instructions that performs a defined task. Instead of writing instructions for multiplication, square-root approximation, or another standard operation each time a problem requires it, a programmer can invoke an existing routine. Its implementation can be tested independently and used by multiple programs.

A-0 took descriptions of required routines and their arguments, retrieved the corresponding machine-code routines from a library, and arranged them into a program. In the terminology of its period, this was a compiler. In modern terminology, much of its operation resembles linking and loading rather than the full translation of a high-level source language into machine code.

The following hypothetical example illustrates the underlying idea. It does not reproduce the historical syntax of A-0.

| Library identifier | Routine | Inputs | Output |
|---|---|---|---|
| R01 | Addition | Two numbers | Sum |
| R02 | Multiplication | Two numbers | Product |
| R03 | Square root | One nonnegative number | Approximate square root |

To compute the length of the hypotenuse of a right triangle with sides 3 and 4, a programmer could describe the desired operations at the routine level:

```text
R02(3, 3) → t1
R02(4, 4) → t2
R01(t1, t2) → t3
R03(t3) → result
```

The resulting value is 5. Rather than independently implement each arithmetic procedure, the programmer selects available components and specifies their relationships. An automatic system resolves their placement and prepares the executable representation.

Such reuse has two distinct advantages. First, it reduces duplicated implementation effort. Second, it allows experience gained from previous programs to improve subsequent work. The benefits depend, however, on documented interfaces: users must know the permitted inputs, the meaning of the returned value, and how exceptional conditions are communicated.

A-0 is frequently called the first compiler, but priority depends on the definition adopted. Other early programming systems and theoretical translation methods were being developed in the same period. Its durable historical importance is as an implemented system for automating the assembly of programs from reusable components, not as a claim that every modern compilation technique originated with Hopper. [3, 20–22]

## 12. A-2, software libraries, and collaborative development

Hopper and her colleagues subsequently developed improved automatic programming systems, including A-2, distributed in 1953. These systems expanded the scope of library-based programming and helped make automatic coding a practical service for customers of UNIVAC equipment.

The distribution of programming tools to users created a new relationship between computing vendors and their customers. A computer installation could receive more than physical equipment: it could also obtain programs that simplified the development of other programs. Users could communicate defects, improvements, and additional requirements to the people maintaining the software.

A library of routines is an early example of a shared software infrastructure. The organization must identify each routine, define its interface, record its implementation, and determine which version is appropriate for a particular environment. These requirements are independent of whether the routine is stored on magnetic tape, a disk, or a modern package registry.

Consider a hypothetical tax-calculation routine used by three business programs. If the calculation is duplicated inside all three programs, a change to the tax rules requires three separate modifications. If all three programs call a shared routine, the implementation may be maintained centrally. The latter approach can reduce repeated work, but the updated routine must be tested against all relevant callers. Otherwise, centralization can propagate one defect into multiple applications.

The distinction between a software component and a complete application is also important. A library might supply a method of comparing two values, but the application still determines when to compare them and what to do with the result. Libraries make established procedures available; they do not independently define every business or scientific problem.

Hopper's work belongs to the early history of software collaboration. The circulation of routines and programming techniques encouraged the development of communities around particular computing systems. Modern open-source projects, dependency-management tools, and shared application frameworks are much later institutions with different legal and technical arrangements. A-2 should not be described as their direct equivalent, although its distribution illustrates the advantages of sharing and improving reusable software. [6, 17, 20–22]

## 13. Compilers and the separation of software from hardware

A compiler is a program that translates a representation of a computer program into another representation, usually from a higher-level source language into a lower-level language or executable form. The term encompasses a range of translation systems; not every compiler produces native machine code directly.

In a modern compilation toolchain, several distinct operations may occur:

| Stage | Purpose |
|---|---|
| Lexical analysis | Identify meaningful tokens in source text |
| Parsing | Determine grammatical relationships between tokens |
| Semantic analysis | Check language-specific constraints and meanings |
| Intermediate representation | Represent the program in a form suitable for analysis or transformation |
| Optimization | Transform the program to improve relevant performance or resource properties while preserving required behavior |
| Code generation | Produce instructions or another target representation |
| Linking | Resolve references between separately prepared components |
| Loading | Prepare a program for execution in its operating environment |

The exact division of responsibilities differs among implementations. Some systems combine multiple stages, and some execute intermediate instructions through a virtual machine. Early automatic programming systems did not necessarily contain the complete arrangement shown in the table.

The following modern pseudocode expresses a calculation without specifying processor registers or numeric operation codes:

```text
net_pay = gross_pay - deductions
```

A compiler might translate it into abstract operations such as these:

```text
LOAD gross_pay
SUBTRACT deductions
STORE net_pay
```

An actual processor could require different instructions, data representations, or multiple operations for decimal arithmetic. The translator must implement the rules of the source language using the capabilities of the target machine. An interpreter, by contrast, may execute the meaning of the source or an intermediate representation without producing a separately distributed native executable in advance. Many modern systems combine compilation and interpretation.

The abstraction is economically important because source programs can be designed around relatively stable problems instead of being tied completely to a particular hardware implementation. This does not eliminate the need for hardware knowledge. It redistributes that knowledge: compiler engineers concentrate on machine-specific translation, while applications programmers concentrate more heavily on algorithms, data, and business requirements.

Hopper was a major advocate of this redistribution of programming effort. Her early automatic coding systems established a practical path toward the richer forms of compilation developed by her team and by other researchers throughout the 1950s and subsequent decades. [20–23]

## 14. FLOW-MATIC and English-language programming

Hopper directed the development of a business-oriented programming system originally called B-0 and later known as FLOW-MATIC. Developed during the mid-1950s and available by the end of the decade, the system was designed to express data-processing operations in terms more recognizable to users familiar with commercial work.

The vocabulary of a programming language influences the kinds of problems that can be expressed conveniently. A language centered on algebraic expressions is well suited to numerical computation. A language with explicit facilities for moving, comparing, reading, and writing records may provide a more natural representation of administrative tasks.

FLOW-MATIC used English-derived operation words and supported the description and manipulation of business records. Its design helped make a distinction between the definitions of data and the procedures that operated on those data. A record layout could identify meaningful fields rather than requiring the programmer to treat every position as an anonymous numerical location.

Consider an illustrative inventory record:

| Field | Example | Interpretation |
|---|---|---|
| PRODUCT-ID | A001 | Product identifier |
| DESCRIPTION | WIDGET | Product name |
| QUANTITY | 00125 | Units currently held |
| UNIT-PRICE | 000250 | Price in cents |

A procedure can refer to the quantity or product identifier by name. It can compare identifiers from two files, transfer records to another file, or update a specified field. This is more expressive for many administrative tasks than a sequence of instructions referring only to numeric storage positions.

FLOW-MATIC did not permit arbitrary natural-language conversation with a computer. Its English-like statements followed a formal and restricted syntax. The system could translate a valid instruction because its vocabulary and grammar were defined in advance. An ambiguous description such as asking a computer to handle inventory properly would still be insufficient to determine an executable procedure.

The language illustrates the difference between readability and automatic understanding. Readability helps human users inspect programs, communicate requirements, and identify mistakes. Formal syntax gives the translation system a precise basis for interpreting the instructions. Both properties were important to Hopper's conception of automatic programming.

FLOW-MATIC became one of the major antecedents of COBOL. Its importance is not limited to its relationship with that later language: it demonstrated that business data processing warranted language-design features of its own. [3, 6, 23, 24]

## 15. CODASYL and the creation of COBOL

In 1959, representatives of government agencies and computer companies began a coordinated effort to develop a common programming language for business applications. This activity became associated with the Conference on Data Systems Languages (CODASYL). The resulting language was COBOL, an acronym derived from Common Business-Oriented Language.

The project addressed a procurement and maintenance problem. Organizations acquiring computers from competing manufacturers faced the prospect of rewriting extensive applications when they changed hardware. A common source language could reduce this dependence, provided that each manufacturer supplied a compatible implementation.

Hopper promoted the common-language effort, and the experience of her UNIVAC programming group influenced its design. FLOW-MATIC contributed important ideas, while other contemporary systems, including IBM's COMTRAN, also informed the emerging specifications. COBOL was not invented by Hopper alone. Its detailed development depended on committees and participants whose contributions included those of Jean E. Sammet and other government and industry specialists.

The development process required agreements about more than the spelling of operation words. Participants had to establish rules for representing data, describing records, expressing conditional operations, handling files, and identifying programs. They also needed a specification sufficiently precise for multiple teams to implement it independently.

There is a distinction between a language specification and a compiler implementation:

- A specification defines the syntax and required meaning of programs expressed in the language.
- A compiler implements those requirements for a particular computing environment.
- A program uses the language to express an application or calculation.

A common specification does not require all compilers to have identical internal designs. It requires them to produce the behavior stipulated by the language for conforming programs. This separation is central to the history of standardized programming languages.

In December 1960, demonstrations showed that substantially the same COBOL test programs could execute on the UNIVAC II and RCA 501, computers produced by different companies. The demonstrations were evidence of practical cross-vendor portability, although the language's environment descriptions and particular implementations still imposed limitations.

The cooperative character of COBOL's development is essential to its historical interpretation. Hopper's leadership, advocacy, and earlier language work were important, while the common language itself was a distributed engineering achievement. [25–28]

## 16. COBOL structure and a worked business example

COBOL became closely associated with business, financial, and administrative computing. Its design included facilities for describing structured records, representing decimal values, processing files, and expressing sequential procedures. In its conventional organization, a program can contain four principal divisions.

| Division | Function |
|---|---|
| IDENTIFICATION DIVISION | Identifies the program and related descriptive information |
| ENVIRONMENT DIVISION | Describes relevant aspects of the computing environment and input/output configuration |
| DATA DIVISION | Defines data items, records, file descriptions, and working storage |
| PROCEDURE DIVISION | Contains executable statements and control flow |

The following is a modern illustrative COBOL program, written in free-format source style. It is not an original Hopper program or a reproduction of the 1960 COBOL specification. A modern compiler that supports free-format source would be required to compile it as written.

```cobol
identification division.
program-id. invoice-example.

data division.
working-storage section.
01 quantity       pic 9(4) value 12.
01 unit-price     pic 9(4)v99 value 25.50.
01 subtotal       pic 9(8)v99.
01 discount-rate  pic v99 value 0.10.
01 discount-value pic 9(8)v99.
01 amount-due     pic 9(8)v99.
01 display-amount pic Z(7)9.99.

procedure division.
    compute subtotal = quantity * unit-price
    compute discount-value rounded = subtotal * discount-rate
    subtract discount-value from subtotal giving amount-due
    move amount-due to display-amount
    display "Amount due: " display-amount
    stop run.
```

The expected calculation is:

| Item | Calculation | Amount |
|---|---|---:|
| Subtotal | 12 × 25.50 | 306.00 |
| Discount | 306.00 × 0.10 | 30.60 |
| Amount due | 306.00 − 30.60 | 275.40 |

The `PIC` clause, short for `PICTURE`, specifies characteristics of data items. For example, `9(4)V99` describes a numeric item with four integer digits and two fractional digits, with an implied decimal point. Numeric-edited pictures can be used to prepare values for human-readable output. The precise internal storage representation also depends on the applicable `USAGE` and implementation.

A significant property of decimal data descriptions is their suitability for applications in which numbers represent currency amounts or other quantities with defined decimal precision. Binary floating-point arithmetic cannot represent every finite decimal fraction exactly. Decimal or scaled-integer representations can avoid that particular source of approximation, although rounding, overflow, and the treatment of fractional amounts must still be explicitly managed.

A production invoice system would be more complex than this example. It would validate the quantity and price, determine whether discounts were authorized, apply relevant tax and rounding rules, check for arithmetic overflow, and retain an auditable record of the calculation. A language can provide useful abstractions without guaranteeing that business requirements have been correctly implemented.

COBOL's comparatively descriptive style often makes the relationship between a statement and a business operation visible to a human reader. Its verbosity can also increase the amount of source text required for certain operations. Such trade-offs are best understood in relation to the language's intended tasks, rather than through a general claim that one programming language is superior for all purposes. [25–28]

## 17. Portability, compiler validation, and naval standardization

Hopper retired from the Naval Reserve at the end of 1966 but was recalled to active duty in 1967. Her work in the following years concentrated on programming languages, computing standards, and the evaluation of software implementations used by the Navy.

Standardization is particularly consequential in a large organization with numerous computing installations. Different departments may purchase different machines, operate programs for different periods, and exchange information across administrative boundaries. Without common specifications, every interface between systems can become a separate engineering project.

A programming-language standard offers a common basis for procurement and software development. It does not, by itself, establish that a particular compiler conforms to the standard. An implementation may omit required features, interpret a rule incorrectly, or produce an unexpected result under particular conditions.

A validation program therefore supplies test cases with known or independently determined expected behavior. For a hypothetical decimal-arithmetic feature, a small subset of test cases might include:

| Test | Input | Expected behavior |
|---|---|---|
| Basic addition | 12.30 + 4.25 | 16.55 |
| Subtraction to zero | 10.00 − 10.00 | 0.00 |
| Decimal rounding | 2.345 rounded to two places under a specified half-up rule | 2.35 |
| Boundary value | Result exceeds a declared numeric field | Standard-defined size-error behavior for the operation and configuration |

These are explanatory examples, not historical Navy validation test cases. A complete conformance suite would cover the required range of language constructs, including data movement, control flow, arithmetic, and file operations. Testing must also account for the conditions and exceptions actually defined in the relevant edition of the language standard.

Formal standards for COBOL began with the American national standard in 1968 and continued to evolve. A program relying on vendor-specific extensions might operate correctly on one system while failing to compile on another. Portability therefore depends on both compiler conformance and the choices made by the application programmer.

The distinction between validation and application testing remains important. A conforming compiler may accurately translate an application that contains an incorrect business rule. Conversely, a valid program can fail because of a defect in a compiler or its execution environment. Different levels of testing address different sources of risk.

Hopper's naval work helped promote the idea that programming languages were an institutional asset requiring systematic specification, testing, and maintenance. This represents an important connection between the early history of compilers and the modern practice of software quality assurance. [2, 29, 30]

## 18. Nanoseconds, computing education, and public communication

Hopper became widely recognized as a lecturer who used physical objects and practical examples to communicate abstract properties of computing. Among her best-known demonstrations were short pieces of wire representing the approximate distance light travels in a nanosecond. Some of these objects survive in Smithsonian collections.

A nanosecond is one billionth of a second:

```text
1 ns = 0.000000001 s = 10⁻⁹ s
```

The speed of light in a vacuum is exactly 299,792,458 meters per second. Multiplying that speed by one nanosecond gives:

```text
Distance = speed × time
         = 299,792,458 m/s × 10⁻⁹ s
         = 0.299792458 m
         ≈ 30 cm
         ≈ 11.8 inches
```

Hopper used a wire approximately a foot long to make this short interval intuitively understandable. The wire represented a distance corresponding to the vacuum speed of light, not a measured propagation time along that particular wire. Electrical signals in physical transmission media generally propagate at lower speeds depending on their electromagnetic properties.

| Time interval | Approximate distance light travels in a vacuum |
|---|---:|
| 1 nanosecond | 0.30 m |
| 10 nanoseconds | 3.0 m |
| 1 microsecond | 300 m |
| 1 millisecond | 300 km |

The lesson has direct relevance to computer design. Even if an arithmetic operation is very fast, information requires time to travel between physical locations. A component cannot receive information instantaneously from a remote memory device. Physical separation, interconnection design, signal propagation, and protocol overhead influence system performance.

For example, a hypothetical 1,000-kilometer fiber connection with a signal propagation speed of approximately 200,000 kilometers per second imposes a minimum one-way propagation delay of about 5 milliseconds. Its round-trip propagation time alone is about 10 milliseconds. Routing, processing, congestion, and other delays increase the total. Faster computation at either endpoint cannot eliminate the underlying propagation time.

Hopper's educational style joined technical accuracy with a concrete demonstration that people without specialized training could understand. She encouraged programmers and managers to question established procedures, understand the purpose of a task, and distinguish necessary constraints from habits inherited from older technologies. Accounts of her lectures and interviews preserve this aspect of her work alongside the more formal record of programming-language development. [4, 5, 31]

## 19. Later naval career, retirement, and honors

Hopper's return to active naval service in 1967 developed into a long second phase of her military career. She attained the rank of captain in 1973 and commodore in 1983. In 1985 the Navy redesignated the one-star commodore rank as rear admiral (lower half), the rank in which she concluded her career.

On August 14, 1986, she retired at the age of 79. Her extended service was exceptional, particularly given the retirement rules that had led to her earlier departure. She subsequently worked as a consultant for Digital Equipment Corporation, continuing to lecture and communicate with computing professionals.

Her career brought recognition from professional associations, universities, and government institutions. The Association for Computing Machinery established the Grace Murray Hopper Award for outstanding contributions by young computing professionals. The Computer Museum recognized her as its inaugural Fellow in 1987. In 1991 she received the National Medal of Technology, a major federal honor recognizing technological achievement.

Hopper died in Arlington, Virginia, on January 1, 1992, at the age of 85. She was buried at Arlington National Cemetery. The United States Navy named the guided-missile destroyer USS *Hopper* (DDG-70) in her honor. The ship was commissioned on September 6, 1997; some secondary accounts give an earlier date, but the Navy's vessel history identifies the 1997 commissioning.

In November 2016, President Barack Obama posthumously awarded her the Presidential Medal of Freedom. Yale University subsequently renamed one of its residential colleges Grace Hopper College in 2017. Her name is also associated with computing education, professional development events, and research infrastructure.

These honors reflect the combined significance of her military service and scientific career. She was neither exclusively a military administrator nor exclusively a programming-language researcher. Her professional identity linked technical invention, education, industry, government procurement, and institutional leadership. [1–5, 29, 32, 33]

## 20. Historical significance and legacy

Hopper's career occupies an important position between the early history of computing machines and the emergence of software as an independent engineering discipline. The Mark I period demonstrated the labor involved in converting mathematical problems into machine-executable procedures. Her UNIVAC work addressed that labor through reusable programs, automatic coding, and language translation. Her later naval career extended those principles to standards and implementation testing.

The most important continuity across these stages was the effort to reduce dependence on specialized, repeatedly performed machine-level work. An application developer should not have to reconstruct every arithmetic routine, independently design every input/output procedure, or rewrite every program solely because a new machine represents instructions differently. A suitable abstraction can transfer parts of that work into maintained tools and shared specifications.

This principle does not make programming automatic in the sense of eliminating human responsibility. A programmer still needs to define the problem, select appropriate data, anticipate exceptional conditions, and verify that the result satisfies its intended purpose. Higher-level tools can reduce mechanical implementation effort while leaving substantial intellectual and organizational work intact.

Hopper's legacy is particularly visible in enterprise software. Financial institutions, government departments, insurers, and other organizations often operate applications across long periods. The preservation of program behavior, records, and institutional knowledge may be more important than the adoption of a new language merely because it is newer. COBOL's longevity in parts of the business-computing environment illustrates this problem of maintaining critical systems across technological generations.

At the same time, COBOL is not an exclusive or universal solution to enterprise computing. Modern organizations combine programming languages, relational databases, transaction-processing platforms, distributed services, interfaces, and numerous other technologies. The relevant historical lesson is not that every organization should use the same language, but that well-defined contracts and stable representations can preserve investments in software.

Hopper also occupies an important place in the history of women in computing. Early programming involved substantial participation by women, but occupational prestige, advancement opportunities, and professional recognition were unevenly distributed. Her achievements show how mathematical expertise, engineering practice, and leadership could develop within and sometimes challenge those institutional arrangements. Her individual success should not obscure the work of other women who contributed to programming and language design.

Popular accounts often portray her as a solitary inventor who created the first compiler, invented COBOL, and coined the word debugging. These descriptions compress complex historical developments into memorable stories. The documented record offers a more substantial interpretation: Hopper was a pioneering practitioner who repeatedly identified systemic limitations, directed teams developing practical remedies, promoted cooperation among competing institutions, and communicated the resulting ideas to wider audiences.

Her place in computing history rests on these interconnected contributions. They helped establish a conception of software as a durable, reusable, and systematically verifiable body of knowledge rather than merely a temporary set of instructions for an individual machine. [3, 6, 20–30]

## Selected scientific and technical contributions

| Contribution | Period | Historical significance |
|---|---|---|
| Research on polynomial irreducibility | 1930s | Academic work in abstract algebra under Øystein Ore |
| Harvard Mark I programming | 1944–1940s | Practical development of programs for a large automatic electromechanical calculator |
| Mark I operating manual | 1946 | Early systematic documentation of a programmable calculating machine |
| A-0 automatic programming system | 1951–1952 | Early automation of routine selection, program assembly, and preparation for execution |
| A-2 system | 1953 | Further development and distribution of library-based automatic programming |
| FLOW-MATIC | Mid- to late 1950s | Early English-like business data-processing language and important precursor of COBOL |
| COBOL development and adoption | From 1959 | Advocacy, technical influence, and support for collaborative language standardization |
| Navy programming-language standards | 1967–1986 | Promotion of portable software, standards, and systematic compiler evaluation |
| Computing education | Throughout career | Communication of programming and computing principles to technical and nontechnical audiences |

## Selected publications and technical records

| Year | Publication or record | Notes |
|---|---|---|
| 1934 | *New Types of Irreducibility Criteria* | Doctoral dissertation, Yale University |
| 1946 | *A Manual of Operation for the Automatic Sequence Controlled Calculator* | Collective Harvard Computation Laboratory publication; Hopper was a principal contributor and editor |
| 1952 | “The Education of a Computer” | Paper presented at the ACM national meeting; discusses automatic coding and routine libraries |
| 1955 | “Automatic Coding for Digital Computers” | Contemporary account of automatic programming development; preserved in historical technical collections |
| 1958 | *FLOW-MATIC Programming System* | Corporate technical literature documenting the system developed by the UNIVAC programming group |
| 1980 | Oral history interview with Grace Murray Hopper | Retrospective first-person account preserved by the Computer History Museum |

The collective and corporate documents above should not be treated as publications written exclusively by Hopper. Oral histories provide valuable evidence of her recollections but require comparison with contemporary technical records and the testimony of other participants.

## Chronology

| Year | Event |
|---|---|
| 1906 | Born Grace Brewster Murray in New York City on December 9. |
| 1928 | Graduates from Vassar College after studying mathematics and physics. |
| 1930 | Receives a master's degree from Yale and marries Vincent Foster Hopper. |
| 1931 | Begins teaching mathematics at Vassar. |
| 1934 | Completes a doctorate in mathematics at Yale. |
| 1941–1942 | Undertakes further study at New York University. |
| 1943 | Enters the United States Naval Reserve in December. |
| 1944 | Assigned to the Harvard computation project; the Mark I enters service. |
| 1945 | Marriage ends in divorce. |
| 1946 | Joins Harvard's research staff; the laboratory publishes the Mark I operating manual. |
| 1947 | Mark II personnel document the moth incident in a machine logbook. |
| 1949 | Joins the Eckert-Mauchly Computer Corporation. |
| 1950 | Eckert-Mauchly becomes part of Remington Rand. |
| 1951–1952 | Develops the A-0 automatic programming system. |
| 1952 | Presents “The Education of a Computer” at the ACM national meeting. |
| 1953 | A-2 automatic programming system is distributed. |
| 1955 | Remington Rand and Sperry merge; FLOW-MATIC development proceeds in the UNIVAC organization. |
| 1958 | FLOW-MATIC technical literature documents the programming system. |
| 1959 | Common business-language development begins through the effort associated with CODASYL. |
| 1960 | COBOL test programs are successfully demonstrated on computers from two manufacturers. |
| 1966 | Retires from the Naval Reserve at the end of the year. |
| 1967 | Recalled to active naval duty; continues language-standardization work. |
| 1968 | First American national COBOL standard is issued. |
| 1973 | Promoted to captain. |
| 1983 | Promoted to commodore. |
| 1985 | One-star rank redesignated rear admiral (lower half). |
| 1986 | Retires from the Navy on August 14 and subsequently joins Digital Equipment Corporation as a consultant. |
| 1987 | Recognized as the inaugural Fellow of The Computer Museum. |
| 1991 | Receives the National Medal of Technology. |
| 1992 | Dies on January 1; buried at Arlington National Cemetery. |
| 1997 | USS *Hopper* commissioned on September 6. |
| 2016 | Receives the Presidential Medal of Freedom posthumously. |
| 2017 | Yale University renames a residential college in her honor. |

## See also

- Charles Babbage
- Ada Lovelace
- Alan Turing
- John von Neumann
- Claude Shannon
- Dennis Ritchie
- Howard H. Aiken
- Øystein Ore
- Jean E. Sammet
- J. Presper Eckert
- John W. Mauchly
- Harvard Mark I
- Harvard Mark II
- UNIVAC I
- A-0 system
- FLOW-MATIC
- COBOL
- FORTRAN
- CODASYL
- Compiler
- Linker and loader
- Programming language
- Software library
- Subroutine
- Software portability
- Software testing
- Programming-language standardization
- History of computing
- History of business data processing
- Women in computing

## References and further reading

1. Yale University, Office of the President. [Biography of Grace Murray Hopper](https://president.yale.edu/biography-grace-murray-hopper).
2. Naval History and Heritage Command. [Hopper, Grace Murray — Biographical Files](https://www.history.navy.mil/content/history/nhhc/research/library/biographical-files/modern-biographical-files-ndl/modern-bios-h/hopper-grace-murray-text.html). Includes a 1981 naval biography, professional appointments, publications, and later editorial notes.
3. Computer History Museum. [Grace Murray Hopper — 1987 Fellow](https://computerhistory.org/profile/grace-murray-hopper/?alias=bio&person=grace-murray-hopper).
4. Smithsonian Institution. [Grace Hopper: The Navy and Computers](https://www.si.edu/spotlight/women-mathematicians/grace-hopper-the-navy-and-computers).
5. Yale News. [Grace Murray Hopper (1906–1992): A legacy of innovation and service](https://news.yale.edu/2017/02/10/grace-murray-hopper-1906-1992-legacy-innovation-and-service), February 10, 2017.
6. Beyer, Kurt W. *Grace Hopper and the Invention of the Information Age*. MIT Press, 2009. [Publisher's catalog](https://mitpress.mit.edu/9780262517263/grace-hopper-and-the-invention-of-the-information-age/). Scholarly biography and further reading on collaborative invention; the linked catalog is not the complete book.
7. National WWII Museum. [Admiral Grace Murray Hopper: When Women Were Computers](https://www.nationalww2museum.org/war/articles/grace-hopper-woman-computer).
8. Yale News. [Math — not computer science — was Grace Hopper's first language](https://news.yale.edu/2019/03/26/math-not-computer-science-was-grace-hoppers-first-language), March 26, 2019. Addresses the nature of her doctoral research and supervision.
9. Dartmouth College, Department of Mathematics. [Grace Murray Hopper](https://math.dartmouth.edu/~auel/hopper/). Bibliographic information and resources concerning Hopper's algebraic research.
10. Kidwell, Peggy, and Amelia Grabowski. [Grace under pressure](https://americanhistory.si.edu/explore/stories/grace-under-pressure). Smithsonian National Museum of American History, September 25, 2018.
11. Harvard Gazette. [Harvard's Mark 1 finds its new home](https://news.harvard.edu/gazette/story/2021/07/harvards-mark-1-finds-its-new-home/), July 2021.
12. Harvard University, Collection of Historical Scientific Instruments. [IBM Automatic Sequence Controlled Calculator (ASCC) — Harvard Mark I printer](https://chsi.emuseum.com/objects/23490/ibm-automatic-sequence-controlled-calculator-ascc-harvard). Technical collection description.
13. Harvard University, Computation Laboratory. *A Manual of Operation for the Automatic Sequence Controlled Calculator*. Harvard University Press, 1946. [Smithsonian library catalog](https://www.si.edu/object/manual-operation-automatic-sequence-controlled-calculator-staff-computation-laboratory-foreword%3Asiris_sil_143708).
14. Smithsonian Institution, Archives Center. [Grace Murray Hopper Collection — Contents](https://sova.si.edu/record/nmah.ac.0324/contents?i=0&q=%2A&t=C). Archival finding aid.
15. Smithsonian National Museum of American History. [Log Book With Computer Bug](https://americanhistory.si.edu/collections/object/nmah_334663). Collection record for the 1947 moth incident.
16. Smithsonian Institution. [Harvard Mark I paper tape, IBM ASCC](https://www.si.edu/object/harvard-mark-i-paper-tape-ibm-ascc%3Anmah_904270). Artifact documenting the machine's physical programming medium.
17. Hopper, Grace Murray. *Oral History of Grace Hopper*, 1980. Computer History Museum. [Interview transcript](https://archive.computerhistory.org/resources/text/Oral_History/Hopper_Grace/102702026.05.01.pdf). Primary source for further study; linked archival transcript.
18. Computer History Museum. [1951 — Timeline of Computer History](https://www.computerhistory.org/timeline/1951/). Includes the delivery of UNIVAC I to the Census Bureau.
19. Computer History Museum. [1951: Tape unit developed for data storage](https://www.computerhistory.org/storageengine/tape-unit-developed-for-data-storage/).
20. Hopper, Grace Murray. [The education of a computer](https://doi.org/10.1145/609784.609818). *Proceedings of the 1952 ACM National Meeting*, Pittsburgh, 1952. DOI: 10.1145/609784.609818.
21. IEEE Spectrum. [From Punch Cards to Python](https://spectrum.ieee.org/from-punch-cards-to-python). Includes discussion of A-0 and the distinction between early compilers and linker/loader functions.
22. Computer History Museum. [Grace Hopper Legacy Society](https://computerhistory.org/grace-hopper-legacy-society/). Historical overview of Hopper's automatic programming contributions.
23. Hopper, Grace Murray. [Automatic Coding for Digital Computers](https://bitsavers.org/pdf/univac/HopperAutoCodingPaper_1955.pdf), 1955. Historical paper preserved by Bitsavers; further reading.
24. Sperry Rand, UNIVAC Division. [FLOW-MATIC Programming System](https://bitsavers.computerhistory.org/pdf/univac/flow-matic/U1518_FLOW-MATIC_Programming_System_1958.pdf), 1958. Contemporary technical literature; further reading.
25. Smithsonian National Museum of American History. [COBOL](https://americanhistory.si.edu/explore/exhibitions/artifact-walls-cobol). Exhibition overview.
26. Computer History Museum. [Jean Sammet — Fellow Profile](https://computerhistory.org/profile/jean-sammet/). Documents Sammet's role in the committee responsible for COBOL.
27. Smithsonian Institution. [Bound Printout from COBOL Test Program Run December 6, 1960, at RCA](https://www.si.edu/object/bound-printout-cobol-test-program-run-december-6-1960-rca%3Anmah_1389375). Primary artifact from the early cross-vendor demonstrations.
28. Computer History Museum. [1960 — Timeline of Computer History](https://www.computerhistory.org/timeline/1960/). Includes early COBOL development and its portability objectives.
29. Department of the Navy, *CHIPS*. [Rear Adm. Grace Hopper — Accomplishments and Honors](https://www.doncio.navy.mil/chips/ArticleDetails.aspx?ID=2391).
30. American National Standards Institute. *American National Standard COBOL*, X3.23-1968. First American national standard for the language; bibliographic reference for further study.
31. Smithsonian National Museum of American History. [Grace Hopper: The Navy and Computers](https://americanhistory.si.edu/ne/collections/object-groups/women-mathematicians/grace-hopper-the-navy-and-computers). Includes physical artifacts associated with her nanosecond demonstrations.
32. Naval History and Heritage Command. [Rear Admiral Grace Hopper](https://www.history.navy.mil/content/history/nhhc/browse-by-topic/people/namesakes/grace-hopper.html). Includes the official commissioning date of USS *Hopper*.
33. White House, Obama Administration Archives. [Remarks by the President at Presentation of the Presidential Medal of Freedom](https://obamawhitehouse.archives.gov/the-press-office/2016/11/22/remarks-president-presentation-presidential-medal-freedom/), November 22, 2016.

## Classification

- **Collection:** MGU Encyclopedia
- **Division:** Biographies
- **Category:** Scientific Figures
- **Subjects:** Mathematics, computer science, history of computing, automatic programming, compiler design, programming languages, COBOL, business data processing, software engineering, software standardization, United States Navy, women in computing
