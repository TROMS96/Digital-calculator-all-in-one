
%{
#include "calc.tab.h"
#include <stdlib.h>
#include <stdio.h>
%}

%option noyywrap

%%

[0-9]+(\.[0-9]+)? {
    yylval = atof(yytext);
    return NUMBER;
}

"sin"       return SIN;
"cos"       return COS;
"tan"       return TAN;
"asin"      return ASIN;
"acos"      return ACOS;
"atan"      return ATAN;
"log"       return LOG;
"ln"        return LN;
"sqrt"      return SQRT;
"abs"       return ABS;
"fact"      return FACT;

"pi"        return PI;
"e"         return E;

[Dd][Ee][Gg] return MODE_DEG;
[Rr][Aa][Dd] return MODE_RAD;

[ \t\r]+    ;
\n          return '\n';

[-+*/^()!]   return yytext[0];

. {
    fprintf(stderr, "Lexical Error: Invalid character '%s'\n", yytext);
    return INVALID;
}

%%
