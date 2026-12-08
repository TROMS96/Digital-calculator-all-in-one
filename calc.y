
%{
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#define PI_VALUE 3.14159265358979323846
#define EPSILON 1e-12

int yylex(void);
void yyerror(const char *s);

int angle_mode = 0; /* 0 = DEG, 1 = RAD */

double to_radians(double angle)
{
    return angle_mode ? angle : angle * PI_VALUE / 180.0;
}

double to_degrees(double angle)
{
    return angle_mode ? angle : angle * 180.0 / PI_VALUE;
}
%}

%define api.value.type {double}

%token NUMBER INVALID
%token SIN COS TAN ASIN ACOS ATAN
%token LOG LN SQRT ABS FACT
%token PI E
%token MODE_DEG MODE_RAD

%left '+' '-'
%left '*' '/'
%precedence UMINUS
%right '^'
%left '!'

%%

input:
      %empty
    | input line
    ;

line:
      '\n'
    | expression '\n' {
          printf("Result: %.10g\n", $1);
      }
    | MODE_DEG {
          angle_mode = 0;
      } expression '\n' {
          printf("Result: %.10g\n", $3);
      }
    | MODE_RAD {
          angle_mode = 1;
      } expression '\n' {
          printf("Result: %.10g\n", $3);
      }
    | error '\n' {
          yyerrok;
      }
    ;

expression:
      NUMBER
    | PI {
          $$ = PI_VALUE;
      }
    | E {
          $$ = 2.71828182845904523536;
      }

    | expression '+' expression {
          $$ = $1 + $3;
      }
    | expression '-' expression {
          $$ = $1 - $3;
      }
    | expression '*' expression {
          $$ = $1 * $3;
      }
    | expression '/' expression {
          if (fabs($3) < EPSILON) {
              printf("Error: Division by zero!\n");
              YYERROR;
          }
          $$ = $1 / $3;
      }

    | '-' expression %prec UMINUS {
          $$ = -$2;
      }

    | expression '^' expression {
          $$ = pow($1, $3);

          if (!isfinite($$)) {
              printf("Error: Invalid power operation!\n");
              YYERROR;
          }
      }

    | '(' expression ')' {
          $$ = $2;
      }

    /* Trigonometric functions */

    | SIN '(' expression ')' {
          $$ = sin(to_radians($3));

          if (fabs($$) < EPSILON)
              $$ = 0;
      }

    | COS '(' expression ')' {
          $$ = cos(to_radians($3));

          if (fabs($$) < EPSILON)
              $$ = 0;
      }

    | TAN '(' expression ')' {
          double angle = to_radians($3);

          if (fabs(cos(angle)) < EPSILON) {
              printf("Error: Tangent is undefined at this angle!\n");
              YYERROR;
          }

          $$ = tan(angle);

          if (fabs($$) < EPSILON)
              $$ = 0;
      }

    /* Inverse trigonometric functions */

    | ASIN '(' expression ')' {
          if ($3 < -1 || $3 > 1) {
              printf("Error: Invalid inverse trigonometric input!\n");
              YYERROR;
          }

          $$ = to_degrees(asin($3));
      }

    | ACOS '(' expression ')' {
          if ($3 < -1 || $3 > 1) {
              printf("Error: Invalid inverse trigonometric input!\n");
              YYERROR;
          }

          $$ = to_degrees(acos($3));
      }

    | ATAN '(' expression ')' {
          $$ = to_degrees(atan($3));
      }

    /* Logarithmic functions */

    | LOG '(' expression ')' {
          if ($3 <= 0) {
              printf("Error: Log input must be positive!\n");
              YYERROR;
          }

          $$ = log10($3);
      }

    | LN '(' expression ')' {
          if ($3 <= 0) {
              printf("Error: Ln input must be positive!\n");
              YYERROR;
          }

          $$ = log($3);
      }

    /* Square root */

    | SQRT '(' expression ')' {
          if ($3 < 0) {
              printf("Error: Invalid square root input!\n");
              YYERROR;
          }

          $$ = sqrt($3);
      }

    /* Absolute value */

    | ABS '(' expression ')' {
          $$ = fabs($3);
      }

    /* Factorial function */

    | FACT '(' expression ')' {
          if ($3 < 0 || $3 > 170 || floor($3) != $3) {
              printf("Error: Invalid factorial input!\n");
              YYERROR;
          }

          $$ = tgamma($3 + 1);
      }

    | expression '!' {
          if ($1 < 0 || $1 > 170 || floor($1) != $1) {
              printf("Error: Invalid factorial input!\n");
              YYERROR;
          }

          $$ = tgamma($1 + 1);
      }
    ;

%%

void yyerror(const char *s)
{
    (void)s;
    printf("Error: Invalid expression.\n");
}

int main(void)
{
    printf("SCIENTIFIC CALCULATOR (Default: DEG)\n");
    printf("Supports: sin cos tan asin acos atan log ln sqrt abs factorial ^ pi e\n");

    return yyparse();
}
