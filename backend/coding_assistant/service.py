from groq import Groq

from config import GROQ_API_KEY, GROQ_MODEL


SUPPORTED_LANGUAGES = {
    "python",
    "c",
    "cpp",
    "java",
    "sql"
}


class CodingAssistant:

    def __init__(self):
        if not GROQ_API_KEY:
            raise ValueError("GROQ_API_KEY is missing.")

        self.client = Groq(api_key=GROQ_API_KEY)
        self.model = GROQ_MODEL

    def process_code(
        self,
        language: str,
        code: str,
        task: str,
        question: str = "",
        question_count: int = 5
    ) -> dict:

        language = language.lower().strip()
        task = task.lower().strip()

        if task == "practice" and (
            not isinstance(question_count, int)
            or isinstance(question_count, bool)
            or not 1 <= question_count <= 10
        ):
            raise ValueError("Question count must be between 1 and 10.")

        if language not in SUPPORTED_LANGUAGES:
            raise ValueError(
                "Supported languages: Python, C, C++, Java and SQL."
            )

        if task not in {
            "explain",
            "debug",
            "example",
            "practice"
        }:
            raise ValueError(
                "Task must be explain, debug, example or practice."
            )

        if not code.strip() and task not in {"example", "practice"}:
            raise ValueError("Please provide code for this task.")

        task_instructions = {
            "explain": (
                "Explain the supplied code line by line. "
                "Describe its purpose, syntax and execution flow."
            ),
            "debug": (
                "Identify errors in the supplied code. "
                "Explain why they occur and provide corrected code."
            ),
            "example": (
                "Provide a practical beginner-friendly example "
                "in the requested programming language."
            ),
            "practice": (
                f"Generate exactly {question_count} practice questions "
                f"using {language} ONLY. "
                f"All questions, answers, code examples and explanations must be "
                f"appropriate for {language}. "
                f"Never use Python unless the requested language is Python. "
                f"Include correct, language-specific answers and explanations."
            )
        }

        language_rules = (
            "Use standard C++17. Include all required headers, "
            "use correct types and namespaces, and provide a complete "
            "program with int main() when a full program is requested. "
            "Avoid C-only syntax and compiler-specific extensions."
            if language == "cpp"
            else
            "Use PostgreSQL syntax by default. For procedural programming "
            "and loop exercises, use PostgreSQL PL/pgSQL. Clearly identify "
            "the dialect and distinguish ordinary SQL from PL/pgSQL."
            if language == "sql"
            else
            "Use valid, standard syntax for the selected programming language."
        )

        sql_practice_rules = ""

        if language == "sql" and task == "practice":
            sql_practice_rules = f"""

ADDITIONAL POSTGRESQL AND PL/pgSQL PRACTICE RULES:

GENERAL RULES

1. Generate exactly {question_count} meaningful practice questions.

2. Use PostgreSQL syntax. Clearly identify PL/pgSQL exercises.

3. Provide complete answers and concise explanations.

4. Include all necessary table definitions, constraints and assumptions.

5. Make every example invocation compatible with its function or procedure.

6. Do not invent unsupported PostgreSQL syntax.

7. Prefer simple, executable PostgreSQL solutions.

8. Check variable declarations, data types, NULL handling and edge cases.

9. Do not claim that code was executed or tested.

10. Do not sacrifice correctness to produce complicated examples.

FUNCTIONS AND PROCEDURES

11. Never use COMMIT or ROLLBACK inside a PostgreSQL function.

12. Procedures may use transaction control only when PostgreSQL permits it.

13. Do not execute COMMIT or ROLLBACK inside a PL/pgSQL block
    that has an EXCEPTION handler.

14. Explain that a procedure using transaction control must be called
    outside an explicit transaction block.

15. Do not put COMMIT inside a function or an exception-handling block.

16. Do not use function volatility attributes on PROCEDURE definitions.

17. Functions that modify database data must be VOLATILE if an
    explicit volatility attribute is specified.

18. Verify RETURNS TABLE, RETURNS SETOF, RETURN NEXT and RETURN QUERY.

19. Use correctly declared variables and output parameters.

CURSORS AND LOOPS

20. Use valid FOR, WHILE, LOOP and FOREACH syntax.

21. For an explicitly opened REFCURSOR, use FETCH in a loop,
    check FOUND immediately after FETCH and close the cursor.

22. Do not use an explicitly opened REFCURSOR as an undeclared
    cursor FOR loop target.

23. For cursor loops, ensure rows are processed only once where required.

24. Verify loop boundaries and prevent infinite loops.

25. PostgreSQL arrays are generally 1-based. Handle empty arrays
    and array indexing correctly.

26. FOREACH ... IN ARRAY requires an actual PostgreSQL array.

UPSERT AND ROW COUNTS

27. Use INSERT ... ON CONFLICT ... DO UPDATE for UPSERT tasks.

28. Ensure the conflict target has a PRIMARY KEY or UNIQUE constraint.

29. Never use xmax to distinguish inserted rows from updated rows.

30. GET DIAGNOSTICS ROW_COUNT gives the number of affected rows,
    not whether an UPSERT inserted or updated a row.

31. Store ROW_COUNT in a separate variable and add it to running totals.

32. Do not claim exact insert/update counts unless concurrency is handled.

33. If exact insert/update classification is not safely achievable,
    redesign the task to return a reliable total processed count.

34. Do not create unnecessary retry loops.

TEMPORARY TABLES AND RETURN VALUES

35. Avoid temporary tables when a simpler RETURN QUERY solution works.

36. If a temporary table is required, ensure its lifecycle and cleanup
    are correct for repeated calls and the stated transaction.

37. Use table aliases to qualify columns when RETURNS TABLE output
    variables could cause ambiguous references.

38. Do not assume CREATE TEMP TABLE IF NOT EXISTS guarantees
    that an existing temporary table has the expected structure.

39. Ensure temporary table contents do not leak between calls.

JSONB AND ARRAYS

40. Validate JSON input before casting values.

41. Check jsonb_typeof before treating input as an array.

42. Handle SQL NULL, JSON null, empty arrays and missing properties.

43. Validate required fields before inserting records.

44. Validate numeric strings before casting them to integer or numeric.

45. When using jsonb_array_elements, explicitly alias the output column,
    for example: FROM jsonb_array_elements(p_items) AS x(item).

46. When using array_agg, aggregate the correctly aliased JSONB value.

47. Handle array_agg returning NULL for empty input.

BATCH PROCESSING AND AGGREGATION

48. If LIMIT is used with array_agg, apply ORDER BY and LIMIT
    inside a subquery before performing the aggregation.

49. Verify that batch processing actually limits the number of rows.

50. Use deterministic ordering when selecting a limited batch.

51. Do not accidentally aggregate or process every row when a batch
    size is specified.

EXCEPTION HANDLING AND RETRIES

52. Use valid PostgreSQL exception condition names.

53. For deadlock retry examples, catch only the intended condition.

54. Keep the database operation inside the protected exception block.

55. Understand that an exception block rolls back its subtransaction.

56. Do not commit inside the protected exception block.

57. Put permitted transaction control outside the exception block.

58. Verify retry limits, attempt increments and back-off behavior.

59. Do not claim that a simple INSERT necessarily produces a deadlock.

60. Explain assumptions required for a realistic concurrency example.

FINAL VALIDATION

61. Review all {question_count} questions and complete answers independently.

62. Check syntax, function signatures, table definitions and column names.

63. Check PostgreSQL-specific restrictions.

64. Check NULL handling, empty arrays and invalid input.

65. Check transaction boundaries and concurrency claims.

66. Check that explanations accurately describe the code.

67. Correct errors before returning the final response.

68. Output exactly {question_count} questions with complete answers and explanations.

69. If a requested task is invalid, explain the limitation and provide
    a valid PostgreSQL alternative.

70. Never state that the solutions were executed or verified in a database.

"""

        prompt = f"""

You are ArchintX Coding Assistant, a concise and accurate programming tutor.

LANGUAGE: {language}
TASK: {task}

TASK INSTRUCTIONS:
{task_instructions[task]}

STUDENT QUESTION:
{question or "No additional question provided."}

STUDENT CODE:
{code or "No code supplied. Create a suitable example."}

LANGUAGE-SPECIFIC RULES:
{language_rules}

{sql_practice_rules}

RESPONSE RULES:

1. Answer the student's specific request directly.

2. Keep explanations concise and relevant.

3. Use valid syntax for the requested language.

4. Put all code inside correctly labelled Markdown code fences.

5. Do not mix explanations into code blocks.

6. For explain: use short sections for Purpose, Execution and Key Concepts.

7. For debug: identify the error, provide corrected code and briefly explain fixes.

8. For example: provide one complete, relevant example and a short explanation.

9. For practice: provide exactly {question_count} questions, answers and brief explanations.

10. Avoid repeated introductions, unnecessary conclusions and unrelated suggestions.

11. Never claim code was executed or tested unless it actually was.

12. If information is missing, state the necessary assumption.

13. For practice tasks, every question, solution, code block and explanation
    must follow the selected LANGUAGE. Never substitute Python or another language.

Return only the requested programming assistance.

"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are ArchintX Coding Assistant, "
                        "a patient programming tutor."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2,
            max_completion_tokens=5000
        )

        result = response.choices[0].message.content or ""

        # Additional PostgreSQL review for SQL practice only.
        # Other languages and task types retain their original flow.
        if language == "sql" and task == "practice" and result.strip():

            review_prompt = f"""

You are a senior PostgreSQL and PL/pgSQL code reviewer.

Review the following generated practice set carefully.

It must contain exactly {question_count} questions, each with a complete answer
and a concise explanation.

ORIGINAL STUDENT TOPIC:
{question or code or "loops"}

GENERATED PRACTICE SET:
{result}

YOUR TASK:

1. Review every question and its complete answer.

2. Correct PostgreSQL syntax errors.

3. Correct PL/pgSQL declaration and variable errors.

4. Check all function and procedure signatures and invocation examples.

5. Check cursor OPEN, FETCH, FOUND and CLOSE usage.

6. Check RETURNS TABLE output-variable ambiguity.

7. Check temporary-table creation, reuse and cleanup.

8. Check JSONB array aliases, JSON validation and casting.

9. Check array_agg and LIMIT behavior.

10. Check batch limits and row-count accumulation.

11. Check UPSERT behavior. Never use xmax to classify inserts and updates.

12. Check transaction-control restrictions.

13. Never put COMMIT or ROLLBACK inside an exception-handling block.

14. Check deadlock retry logic, rollback behavior and transaction boundaries.

15. Remove claims that are not supported by the implementation.

16. Ensure each explanation accurately matches its code.

17. Preserve the original learning topic and difficulty.

18. Do not change the selected language from PostgreSQL/PLpgSQL.

19. If a question is technically invalid, replace it with a valid
    PostgreSQL question on the same topic.

20. Do not claim that code has been executed or tested.

IMPORTANT:

- Return the complete corrected practice set, not a list of criticisms.

- Include exactly {question_count} questions.

- Include a complete answer and explanation for each.

- Include necessary table definitions and assumptions.

- Use valid PostgreSQL syntax.

- Do not include Python, C, C++ or Java examples.

- Do not mention this review process.

- Do not claim database execution or successful runtime testing.

Return only the corrected practice set.

"""

            review_response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a strict PostgreSQL and PL/pgSQL "
                            "reviewer. Correct technical errors instead "
                            "of merely describing them."
                        )
                    },
                    {
                        "role": "user",
                        "content": review_prompt
                    }
                ],
                temperature=0.1,
                max_completion_tokens=6000
            )

            reviewed_result = (
                review_response.choices[0].message.content or ""
            )

            if reviewed_result.strip():
                result = reviewed_result

        return {
            "language": language,
            "task": task,
            "response": result.strip(),
            "status": "success"
        }