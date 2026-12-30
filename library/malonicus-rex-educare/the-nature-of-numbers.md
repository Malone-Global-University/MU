---

title: "The Nature of Numbers"
subtitle: "Are some infinities bigger than others?"
uuid: "fb3dd860-89e4-4938-9c01-d2347bf97efd"
template: book
status: completed
uploaded_date: "2026-12-27"
updated_date: "2026-12-27"
tags: [mathematics, foundations]
---

## Explore

::: explore

You walk into a theater. Without counting anything, how could you tell whether there are more seats or more people?

Now compare these two lists, which never end:

::: math
1, 2, 3, 4, 5, 6, …  
2, 4, 6, 8, 10, 12, …
:::

Are there more counting numbers than even numbers? Decide, and write down your reason before reading on.
:::

## Counting

The theater puzzle has a simple answer. Ask everyone to sit down. If each person gets one seat and no seat is left over, the two collections are the same size. This is **one-to-one matching**, and it needs no number words at all. A shepherd could match sheep to pebbles.

People have been cutting tally marks for a very long time. The Ishango bone, from central Africa and roughly 20,000 years old, carries grouped notches, though scholars disagree about what they recorded. A number such as five is what a hand, a set of five pebbles and five days have in common.

## Zero and the negatives

The counting numbers cannot answer every question they raise. What is 3 − 3? What is 3 − 5? In 628 the Indian mathematician Brahmagupta set out rules for calculating with zero and with negative quantities, which he described as fortunes and debts. Many European writers distrusted negative numbers for about another thousand years.

Adding zero and the negatives gives the **integers**: …, −2, −1, 0, 1, 2, … Now every subtraction has an answer.

## Fractions

Share three loaves among four people and you need a new kind of number again. A **rational number** is a ratio of two integers, with a nonzero bottom. Between any two rationals lies another: their average. So there is no “next” fraction, and they crowd the number line everywhere. Surely they fill it?

## The gap

Draw a square with sides of length 1. Its diagonal has length √2. Followers of Pythagoras discovered that this length is not a ratio of whole numbers. Later legend credits Hippasus and says he was drowned for it, but the evidence is thin.

::: proof Why √2 is not a fraction

Suppose √2 = *a*/*b*, with the fraction in lowest terms. Then *a*² = 2*b*². So *a*² is even, which forces *a* to be even. Write *a* = 2*k*. Then 4*k*² = 2*b*², so *b*² = 2*k*², and *b* is even too. But then the fraction was not in lowest terms. The assumption must be false.
:::

The **real numbers** include the rationals and fill every such gap. You can picture each as a decimal that may run forever. Rationals eventually repeat, as in 1/3 = 0.333…; irrationals never settle into a repeating block. Saying precisely what “no gaps” means took until the nineteenth century, when Richard Dedekind and others gave rigorous constructions.

::: editor CROSS-REFERENCE
Real Analysis, completeness.
:::

## Infinity

In 1638 Galileo noticed something troubling. The perfect squares 1, 4, 9, 16, … are only some of the counting numbers, yet each counting number *n* can be matched with its square *n*². He concluded that “more” and “fewer” do not apply to infinite collections.

In the 1870s Georg Cantor took the other road: trust the matching. If two collections can be paired off completely, call them the same size. Then your two lists from the start are equal, since each *n* pairs with 2*n*. A part can be as large as the whole.

A set that can be matched with the counting numbers is called **countable**. In other words, its members can be put in a list on which each one eventually appears.

:::: explore The full hotel

A hotel has rooms 1, 2, 3, and so on forever, all occupied. This puzzle is associated with David Hilbert. How can you make room for one new guest? For infinitely many new guests?

::: solution One solution

For one guest, move everyone from room *n* to room *n* + 1. For infinitely many, move everyone from room *n* to room 2*n*, which frees all the odd rooms.
:::
::::

## Can the fractions be listed?

It seems impossible, because there is no next fraction. But a list need not go in order of size. Take the positive fractions and group them by the sum of top and bottom:

::: math
1/1 | 1/2, 2/1 | 1/3, 3/1 | 1/4, 2/3, 3/2, 4/1 | …
:::

We skip repeats such as 2/2. Each group is finite, and every fraction belongs to one, so every fraction gets a place in line. The rationals are no more numerous than the counting numbers.

## Cantor’s diagonal

Can the real numbers be listed too? Cantor proved in 1874 that they cannot, and in 1891 he gave the beautiful argument below.

Suppose someone hands you a list that claims to contain every real number between 0 and 1. It might begin like this:

::: math
1st: 0.**5**1729…  
2nd: 0.4**1**333…  
3rd: 0.82**5**46…  
4th: 0.999**0**1…
:::

Build a new number digit by digit. Look at the *n*th digit of the *n*th number. If it is 5, write 4. Otherwise, write 5. Our example gives 0.4545…

This new number differs from the first entry in the first digit, from the second in the second digit, and so on. It is nowhere on the list. (Using only 4s and 5s avoids the case where one number has two decimal forms.) The same trick defeats *every* list.

**So the answer to our question is yes.** The infinity of the real numbers is bigger than the infinity of the counting numbers.

## Where the story stays open

Is there a size of infinity strictly between these two? Cantor thought not. This is the **continuum hypothesis**. Kurt Gödel (1940) and Paul Cohen (1963) together showed that the standard axioms of set theory can neither disprove nor prove it, assuming those axioms are consistent.

::: editor EXPAND
Independence results and the search for new axioms.
:::

## Go further

1. Find a way to list all the integers, including the negatives.
2. Adapt the proof above to show that √3 is irrational. Where does the same idea fail for √4?
3. In the diagonal argument, why can’t we just add the new number to the top of the list?
4. Are the finite strings of letters countable? What might that say about which numbers we can describe?

## Bridges

Matching returns in Sets and Functions. Proof by contradiction is examined in Logic and Proof. The diagonal trick reappears in Information and Computation, where it helps show that some problems no computer program can solve.

