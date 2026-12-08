CC = gcc
FLEX = flex
BISON = bison

all: calculator

calc.tab.c calc.tab.h: src/calc.y
	$(BISON) -d -o calc.tab.c src/calc.y

lex.yy.c: src/calc.l calc.tab.h
	$(FLEX) -o lex.yy.c src/calc.l

calculator: calc.tab.c lex.yy.c
	$(CC) -Wall -Wextra -std=c11 calc.tab.c lex.yy.c -o calculator -lm

clean:
	rm -f calculator.exe calculator calc.tab.c calc.tab.h lex.yy.c calc
