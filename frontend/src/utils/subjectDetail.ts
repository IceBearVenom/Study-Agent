export const INITIAL_SUMMARY = String.raw`
# Introduction to Mathematics

Mathematics is the study of numbers, structures, patterns, and relationships. It provides tools for solving problems in science, engineering, economics, and everyday life.

## 1. Basic Concepts

Mathematics consists of several fundamental concepts:

- **Arithmetic:** Working with numbers and basic operations.
- **Algebra:** Studying variables and equations.
- **Geometry:** Studying shapes, sizes, and spatial relationships.
- **Calculus:** Studying change and continuous motion.

### 1.1 Important Mathematical Operations

| Operation | Symbol | Example | Result |
|---|---|---|---|
| Addition | + | 5 + 3 | 8 |
| Subtraction | - | 10 - 4 | 6 |
| Multiplication | × | 4 × 3 | 12 |
| Division | ÷ | 20 ÷ 5 | 4 |
| Exponent | ^ | 2^3 | 8 |

## 2. Algebra

Algebra uses symbols and variables to represent unknown values.

For example, consider the equation:

$$
2x + 5 = 15
$$

To find the value of \(x\):

1. Subtract 5 from both sides.
2. Divide both sides by 2.
3. Obtain the final answer.

Therefore:

$$
x = \frac{15 - 5}{2} = 5
$$

### 2.1 Quadratic Equations

A quadratic equation has the general form:

$$
ax^2 + bx + c = 0
$$

The quadratic formula is used to find its roots:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Where:

- \(a\) is the coefficient of \(x^2\).
- \(b\) is the coefficient of \(x\).
- \(c\) is the constant term.

The discriminant determines the nature of the roots:

$$
\Delta = b^2 - 4ac
$$

- If \(\Delta > 0\), there are two distinct real roots.
- If \(\Delta = 0\), there is one repeated real root.
- If \(\Delta < 0\), there are two complex roots.

## 3. Calculus

Calculus studies how quantities change. Its two main branches are differentiation and integration.

### 3.1 Differentiation

The derivative measures the rate of change of a function.

The power rule is:

$$
\frac{d}{dx}x^n = nx^{n-1}
$$

For example:

$$
f(x) = 3x^2 + 2x + 5
$$

Its derivative is:

$$
f'(x) = 6x + 2
$$

### 3.2 Integration

Integration is used to calculate accumulated quantities, areas, and volumes.

An example of an indefinite integral:

$$
\int x^2 \, dx = \frac{x^3}{3} + C
$$

A definite integral:

$$
\int_0^2 x^2 \, dx = \frac{8}{3}
$$

## 4. Linear Algebra

Matrices are rectangular arrangements of numbers organized into rows and columns.

An example of a matrix:

$$
A =
\begin{bmatrix}
1 & 2 \\
3 & 4
\end{bmatrix}
$$

The determinant of a 2 × 2 matrix is:

$$
\det(A) = ad - bc
$$

For the matrix above:

$$
\det(A) = (1)(4) - (2)(3) = -2
$$

## 5. Important Properties

> Mathematics is not only about memorizing formulas. Understanding the relationships between mathematical concepts is essential for solving problems.

**Key takeaways:**

- Algebra helps represent unknown quantities.
- Quadratic equations can be solved using the quadratic formula.
- Differentiation measures instantaneous rates of change.
- Integration calculates accumulated quantities.
- Matrices are essential tools in linear algebra.

## 6. Code Example

Mathematical operations can also be implemented using programming languages.

\`\`\`python
def quadratic_equation(a, b, c):
    discriminant = b**2 - 4*a*c

    if discriminant < 0:
        return "No real roots"

    x1 = (-b + discriminant**0.5) / (2*a)
    x2 = (-b - discriminant**0.5) / (2*a)

    return x1, x2

print(quadratic_equation(1, -5, 6))
\`\`\`

## 7. Quick Review

- [x] Understand basic mathematical operations.
- [x] Learn the structure of quadratic equations.
- [x] Understand differentiation and integration.
- [ ] Practice solving more complex equations.

---

**Conclusion:** Mathematics provides a foundation for logical reasoning, analytical thinking, and scientific problem-solving.
`;