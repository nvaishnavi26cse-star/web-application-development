/*
 * Attendance Margin Calculator & Student Dashboard
 * ================================================
 * Standard: C99 (compiles cleanly with GCC, Clang, MinGW, MSVC)
 *
 * Features:
 *   1. Interactive Attendance Margin Calculator (75% & 85% thresholds)
 *      with exact integer math, visual bar gauge, and what-if table.
 *   2. Dashboard-style horizontal ASCII bar charts for:
 *      - All 20 students (overall attendance with 75% and 85% gates)
 *      - All 7 subjects (average attendance % and average marks)
 *      - Attendance distribution histogram
 *   3. Excel-like grid tables with column letters (A, B, C...) & row numbers:
 *      - Sheet 1: Marks Matrix (20 students x 7 subjects + Total/Avg/Grade)
 *      - Sheet 2: Attendance % Matrix (20 students x 7 subjects + Status)
 *      - Sheet 3: Margin Summary Sheet (75% and 85% miss/attend actions)
 *      - Sheet 4: Detailed Student Report Card (per-subject bars & margins)
 *      - Sheet 5: Full 140-row dataset (20 students x 7 subjects)
 *   4. Real Excel-ready CSV export:
 *      - attendance_summary.csv  (20-row matrix + footer stats)
 *      - attendance_detailed.csv (140-row pivot-ready table)
 *
 * Compile:
 *   gcc -Wall -Wextra -std=c99 -O2 attendance_dashboard.c -o attendance_dashboard
 *
 * Run:
 *   ./attendance_dashboard            (interactive menu)
 *   ./attendance_dashboard --all      (full dashboard + sheets + CSV export)
 *   ./attendance_dashboard --calc 60 42
 */

#ifndef _CRT_SECURE_NO_WARNINGS
#define _CRT_SECURE_NO_WARNINGS
#endif

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define NUM_STUDENTS 20
#define NUM_SUBJECTS 7
#define TARGET_MIN   75
#define TARGET_HIGH  85

/* Bar chart dimensions (40 cells = 2.5% per cell; 75% at 30, 85% at 34) */
#define BAR_CELLS    40
#define BAR_MARK_75  30
#define BAR_MARK_85  34
#define SUBJ_BAR     21

/* ============================================================================
 * Data Structures
 * ============================================================================ */

typedef struct {
    const char *code;
    const char *name;
    int total_held;
} SubjectInfo;

typedef struct {
    const char *roll;
    const char *name;
    int marks[NUM_SUBJECTS];
    int attended[NUM_SUBJECTS];
} Student;

typedef struct {
    int total_held;
    int total_attended;
    int total_marks;
    double avg_marks;
    double overall_pct;
    int meets_75;
    int can_miss_75;
    int need_attend_75;
    int meets_85;
    int can_miss_85;
    int need_attend_85;
} StudentSummary;

/* ============================================================================
 * Dataset: 7 Subjects & 20 Students
 * ============================================================================ */

static const SubjectInfo SUBJECTS[NUM_SUBJECTS] = {
    { "DSA",  "Data Structures & Alg", 48 },
    { "OS",   "Operating Systems",     44 },
    { "DBMS", "Database Management",   46 },
    { "CN",   "Computer Networks",     42 },
    { "DM",   "Discrete Mathematics",  45 },
    { "SE",   "Software Engineering",  40 },
    { "DLD",  "Digital Logic Design",  42 }
};

/* Total classes held across all 7 subjects = 307 */
static const Student STUDENTS[NUM_STUDENTS] = {
    /* Roll       Name             Marks: DSA OS DBMS CN DM SE DLD       Attended: DSA OS DBMS CN DM SE DLD */
    { "CS26-01", "Aarav Sharma",  { 91, 88, 93, 86, 90, 89, 87 }, { 45, 41, 44, 39, 42, 37, 39 } },
    { "CS26-02", "Diya Patel",    { 84, 82, 88, 79, 85, 86, 80 }, { 42, 39, 41, 37, 40, 35, 37 } },
    { "CS26-03", "Rohan Verma",   { 72, 68, 74, 65, 70, 76, 69 }, { 39, 36, 37, 34, 36, 33, 34 } },
    { "CS26-04", "Ananya Nair",   { 95, 92, 96, 91, 94, 93, 95 }, { 46, 42, 44, 40, 43, 38, 40 } },
    { "CS26-05", "Kabir Mehta",   { 58, 54, 61, 52, 56, 63, 55 }, { 33, 29, 32, 28, 31, 28, 28 } },
    { "CS26-06", "Sneha Reddy",   { 81, 79, 85, 77, 82, 84, 80 }, { 41, 38, 40, 36, 39, 35, 36 } },
    { "CS26-07", "Vikram Singh",  { 64, 61, 66, 59, 62, 68, 60 }, { 35, 32, 34, 30, 32, 29, 30 } },
    { "CS26-08", "Priya Iyer",    { 89, 86, 90, 84, 88, 87, 85 }, { 44, 40, 42, 38, 41, 36, 38 } },
    { "CS26-09", "Arjun Gupta",   { 71, 67, 73, 68, 69, 74, 66 }, { 38, 34, 36, 33, 35, 31, 33 } },
    { "CS26-10", "Meera Joshi",   { 83, 80, 86, 78, 84, 85, 82 }, { 42, 38, 41, 37, 39, 35, 37 } },
    { "CS26-11", "Karthik Rao",   { 52, 49, 55, 48, 51, 57, 50 }, { 31, 28, 29, 26, 28, 25, 27 } },
    { "CS26-12", "Neha Kulkarni", { 76, 74, 79, 72, 75, 80, 73 }, { 40, 36, 38, 34, 37, 33, 35 } },
    { "CS26-13", "Siddharth Das", { 69, 66, 71, 64, 67, 72, 68 }, { 37, 33, 35, 32, 34, 31, 32 } },
    { "CS26-14", "Pooja Menon",   { 88, 85, 92, 83, 89, 90, 86 }, { 44, 40, 43, 39, 41, 37, 39 } },
    { "CS26-15", "Aditya Bansal", { 66, 63, 68, 62, 65, 70, 64 }, { 36, 32, 34, 31, 33, 30, 31 } },
    { "CS26-16", "Kavya Pillai",  { 79, 77, 82, 75, 78, 81, 76 }, { 40, 37, 39, 35, 38, 34, 36 } },
    { "CS26-17", "Rahul Desai",   { 47, 45, 50, 44, 48, 52, 46 }, { 28, 25, 27, 24, 26, 24, 25 } },
    { "CS26-18", "Ishita Sen",    { 86, 84, 89, 82, 87, 88, 83 }, { 43, 40, 42, 38, 40, 36, 38 } },
    { "CS26-19", "Nikhil Kumar",  { 68, 65, 70, 63, 67, 71, 66 }, { 36, 33, 35, 32, 34, 30, 31 } },
    { "CS26-20", "Tanvi Bhat",    { 82, 78, 84, 76, 81, 83, 79 }, { 41, 37, 39, 36, 38, 34, 36 } }
};

/* ============================================================================
 * Core Calculation Helpers (Exact Integer Arithmetic)
 * ============================================================================ */

/*
 * Returns 1 if attended/held >= target_pct/100, else 0.
 *   If meeting target: *can_miss    = floor((100*attended - target*held) / target)
 *   If below target:   *need_attend = ceil((target*held - 100*attended) / (100 - target))
 */
static int calc_margin(int held, int attended, int target_pct,
                       int *can_miss, int *need_attend) {
    long long lhs, rhs, num, den;

    if (can_miss)    *can_miss = 0;
    if (need_attend) *need_attend = 0;

    if (held <= 0 || attended < 0 || attended > held ||
        target_pct <= 0 || target_pct >= 100) {
        return 0;
    }

    lhs = (long long)attended * 100LL;
    rhs = (long long)target_pct * (long long)held;

    if (lhs >= rhs) {
        if (can_miss) {
            *can_miss = (int)((lhs - rhs) / target_pct);
        }
        return 1;
    } else {
        if (need_attend) {
            num = rhs - lhs;
            den = 100LL - target_pct;
            *need_attend = (int)((num + den - 1LL) / den);
        }
        return 0;
    }
}

static double calc_pct(int attended, int held) {
    if (held <= 0) return 0.0;
    return (double)attended * 100.0 / (double)held;
}

static const char *status_label(double pct) {
    if (pct + 1e-9 >= (double)TARGET_HIGH) return "SAFE";
    if (pct + 1e-9 >= (double)TARGET_MIN)  return "WARN";
    return "RISK";
}

static const char *grade_from_avg(double avg) {
    if (avg >= 90.0) return "A+";
    if (avg >= 80.0) return "A ";
    if (avg >= 70.0) return "B+";
    if (avg >= 60.0) return "B ";
    if (avg >= 50.0) return "C ";
    if (avg >= 40.0) return "D ";
    return "F ";
}

static const char *grade_from_avg_csv(double avg) {
    if (avg >= 90.0) return "A+";
    if (avg >= 80.0) return "A";
    if (avg >= 70.0) return "B+";
    if (avg >= 60.0) return "B";
    if (avg >= 50.0) return "C";
    if (avg >= 40.0) return "D";
    return "F";
}

static void compute_student_summary(const Student *st, StudentSummary *out) {
    int j;
    out->total_held = 0;
    out->total_attended = 0;
    out->total_marks = 0;

    for (j = 0; j < NUM_SUBJECTS; j++) {
        out->total_held     += SUBJECTS[j].total_held;
        out->total_attended += st->attended[j];
        out->total_marks    += st->marks[j];
    }

    out->avg_marks   = (double)out->total_marks / (double)NUM_SUBJECTS;
    out->overall_pct = calc_pct(out->total_attended, out->total_held);
    out->meets_75    = calc_margin(out->total_held, out->total_attended,
                                   TARGET_MIN, &out->can_miss_75, &out->need_attend_75);
    out->meets_85    = calc_margin(out->total_held, out->total_attended,
                                   TARGET_HIGH, &out->can_miss_85, &out->need_attend_85);
}

static void format_margin_short(int meets, int can_miss, int need_attend,
                                char *buf, size_t buf_size) {
    if (meets) {
        snprintf(buf, buf_size, "Miss %d", can_miss);
    } else {
        snprintf(buf, buf_size, "Need %d", need_attend);
    }
}

/* ============================================================================
 * UI & Drawing Helpers
 * ============================================================================ */

static void print_rule(char ch, int width) {
    int i;
    for (i = 0; i < width; i++) putchar(ch);
    putchar('\n');
}

static void print_banner(const char *title) {
    putchar('\n');
    print_rule('=', 79);
    printf("  %s\n", title);
    print_rule('=', 79);
}

/*
 * Draws a 42-char gated bar inside '[' ']':
 *   chars 0..29  -> 0%..75%
 *   '|'          -> exact 75% gate
 *   chars 30..33 -> 75%..85%
 *   '|'          -> exact 85% gate
 *   chars 34..39 -> 85%..100%
 */
static void print_gated_bar(double pct) {
    int filled, i;
    char fill_ch;

    if (pct < 0.0) pct = 0.0;
    if (pct > 100.0) pct = 100.0;

    /* Slight epsilon avoids floating-point 74.9999999 for exact 75.00% */
    filled = (int)(pct * (double)BAR_CELLS / 100.0 + 1e-6);
    if (filled > BAR_CELLS) filled = BAR_CELLS;

    if (pct + 1e-9 >= (double)TARGET_HIGH) {
        fill_ch = '#';
    } else if (pct + 1e-9 >= (double)TARGET_MIN) {
        fill_ch = '=';
    } else {
        fill_ch = '!';
    }

    putchar('[');
    for (i = 0; i < BAR_CELLS; i++) {
        if (i == BAR_MARK_75 || i == BAR_MARK_85) {
            putchar('|');
        }
        putchar(i < filled ? fill_ch : '.');
    }
    putchar(']');
}

static void print_simple_bar(double pct, int width, char fill_ch) {
    int filled, i;
    if (pct < 0.0) pct = 0.0;
    if (pct > 100.0) pct = 100.0;
    filled = (int)(pct * (double)width / 100.0 + 1e-6);
    if (filled > width) filled = width;

    putchar('[');
    for (i = 0; i < width; i++) {
        putchar(i < filled ? fill_ch : '.');
    }
    putchar(']');
}

static int read_int_prompt(const char *prompt, int *out_val) {
    char line[128];
    char *endptr;
    long val;

    printf("%s", prompt);
    fflush(stdout);
    if (!fgets(line, sizeof(line), stdin)) {
        return 0;
    }
    val = strtol(line, &endptr, 10);
    if (endptr == line) {
        return 0;
    }
    while (*endptr == ' ' || *endptr == '\t' || *endptr == '\r' || *endptr == '\n') {
        endptr++;
    }
    if (*endptr != '\0') {
        return 0;
    }
    *out_val = (int)val;
    return 1;
}

static void pause_enter(void) {
    char dummy[64];
    printf("\nPress ENTER to continue...");
    fflush(stdout);
    if (!fgets(dummy, sizeof(dummy), stdin)) {
        /* ignore EOF */
    }
}

/* ============================================================================
 * 1. Attendance Margin Calculator
 * ============================================================================ */

static void print_margin_verdict(int held, int attended, int target_pct) {
    int can_miss, need_attend, meets;
    double proj_ok, proj_next;

    meets = calc_margin(held, attended, target_pct, &can_miss, &need_attend);

    printf("  Target %d%% : ", target_pct);
    if (meets) {
        proj_ok = calc_pct(attended, held + can_miss);
        proj_next = calc_pct(attended, held + can_miss + 1);
        printf("SAFE  -> Can safely MISS %d class%s\n",
               can_miss, (can_miss == 1 ? "" : "es"));
        printf("               After missing %d : %d/%d = %.2f%% (still >= %d%%)\n",
               can_miss, attended, held + can_miss, proj_ok, target_pct);
        printf("               If you miss %d   : %d/%d = %.2f%% (drops below %d%%)\n",
               can_miss + 1, attended, held + can_miss + 1, proj_next, target_pct);
    } else {
        proj_ok = calc_pct(attended + need_attend, held + need_attend);
        printf("SHORT -> MUST ATTEND %d consecutive class%s\n",
               need_attend, (need_attend == 1 ? "" : "es"));
        printf("               After attending %d: %d/%d = %.2f%% (reaches >= %d%%)\n",
               need_attend, attended + need_attend, held + need_attend, proj_ok, target_pct);
        if (need_attend > 1) {
            proj_next = calc_pct(attended + need_attend - 1, held + need_attend - 1);
            printf("               At %d attended    : %d/%d = %.2f%% (still < %d%%)\n",
                   need_attend - 1, attended + need_attend - 1,
                   held + need_attend - 1, proj_next, target_pct);
        }
    }
}

static void show_calculator_report(int held, int attended, int planned_absences) {
    double cur_pct, pct;
    int eff_held;
    int deltas[] = { 1, 2, 3, 5, 10 };
    int i, d;

    print_banner("ATTENDANCE MARGIN CALCULATOR RESULT");

    if (held <= 0) {
        printf("  Error: Total classes held must be greater than 0.\n");
        return;
    }
    if (attended < 0 || attended > held) {
        printf("  Error: Classes attended (%d) must be between 0 and %d.\n", attended, held);
        return;
    }
    if (planned_absences < 0) {
        printf("  Error: Planned future absences cannot be negative.\n");
        return;
    }

    eff_held = held + planned_absences;
    cur_pct = calc_pct(attended, held);
    pct = calc_pct(attended, eff_held);

    printf("  Classes Held     : %d\n", held);
    printf("  Classes Attended : %d  (Missed so far: %d)\n", attended, held - attended);
    printf("  Current Rate     : %.2f%%  [%s]\n", cur_pct, status_label(cur_pct));
    if (planned_absences > 0) {
        printf("  Planned Absences : %d  -> Predicted: %d/%d = %.2f%%  [%s]\n",
               planned_absences, attended, eff_held, pct, status_label(pct));
    }
    putchar('\n');

    printf("                   0%%        25%%       50%%        75%%  85%%   100%%\n");
    printf("  Progress       : ");
    print_gated_bar(pct);
    printf(" %.2f%%\n\n", pct);

    print_rule('-', 79);
    print_margin_verdict(eff_held, attended, TARGET_MIN);
    putchar('\n');
    print_margin_verdict(eff_held, attended, TARGET_HIGH);
    print_rule('-', 79);

    /* What-if projection table */
    printf("\n  WHAT-IF PROJECTION TABLE (from %d/%d)\n", attended, eff_held);
    printf("  +-------------+---------------------+---------------------+\n");
    printf("  | Next N Cls  | If You ATTEND All N | If You MISS All N   |\n");
    printf("  +-------------+---------------------+---------------------+\n");
    for (i = 0; i < 5; i++) {
        double p_att, p_miss;
        d = deltas[i];
        p_att  = calc_pct(attended + d, eff_held + d);
        p_miss = calc_pct(attended, eff_held + d);
        printf("  | +%2d classes | %3d/%-3d = %6.2f%% %4s | %3d/%-3d = %6.2f%% %4s |\n",
               d,
               attended + d, eff_held + d, p_att,  status_label(p_att),
               attended,     eff_held + d, p_miss, status_label(p_miss));
    }
    printf("  +-------------+---------------------+---------------------+\n");
}

static void run_interactive_calculator(void) {
    int held = 0, attended = 0, planned = 0;
    char again[16];

    do {
        print_banner("INTERACTIVE ATTENDANCE MARGIN CALCULATOR");
        if (!read_int_prompt("  Enter total classes HELD     : ", &held)) {
            printf("  Invalid number.\n");
            break;
        }
        if (!read_int_prompt("  Enter total classes ATTENDED : ", &attended)) {
            printf("  Invalid number.\n");
            break;
        }
        if (!read_int_prompt("  Planned future ABSENCES (0+) : ", &planned)) {
            planned = 0;
        }
        show_calculator_report(held, attended, planned);

        printf("\n  Calculate another? (y/n): ");
        fflush(stdout);
        if (!fgets(again, sizeof(again), stdin)) break;
    } while (again[0] == 'y' || again[0] == 'Y');
}

/* ============================================================================
 * 2. Bar Chart Dashboard
 * ============================================================================ */

static void show_dashboard(void) {
    StudentSummary sums[NUM_STUDENTS];
    double sum_att_pct = 0.0, sum_marks_avg = 0.0;
    double best_pct = -1.0, worst_pct = 101.0;
    int best_idx = 0, worst_idx = 0;
    int cnt_safe = 0, cnt_warn = 0, cnt_risk = 0;
    int bucket[4] = { 0, 0, 0, 0 }; /* <65, 65-74.99, 75-84.99, 85-100 */
    const char *bucket_labels[4] = { "< 65%  ", "65-74% ", "75-84% ", "85-100%" };
    int i, j;

    for (i = 0; i < NUM_STUDENTS; i++) {
        compute_student_summary(&STUDENTS[i], &sums[i]);
        sum_att_pct   += sums[i].overall_pct;
        sum_marks_avg += sums[i].avg_marks;

        if (sums[i].overall_pct > best_pct) {
            best_pct = sums[i].overall_pct;
            best_idx = i;
        }
        if (sums[i].overall_pct < worst_pct) {
            worst_pct = sums[i].overall_pct;
            worst_idx = i;
        }

        if (sums[i].meets_85)      cnt_safe++;
        else if (sums[i].meets_75) cnt_warn++;
        else                       cnt_risk++;

        if (sums[i].overall_pct + 1e-9 >= 85.0)      bucket[3]++;
        else if (sums[i].overall_pct + 1e-9 >= 75.0) bucket[2]++;
        else if (sums[i].overall_pct + 1e-9 >= 65.0) bucket[1]++;
        else                                         bucket[0]++;
    }

    print_banner("ATTENDANCE & PERFORMANCE DASHBOARD (20 STUDENTS x 7 SUBJECTS)");

    /* KPI Summary Cards */
    printf("+------------------+------------------+------------------+------------------+\n");
    printf("|  CLASS AVG ATT   |  CLASS AVG MARK  |   SAFE (>=85%%)   |   WARN (75-84%%)  |\n");
    printf("|      %5.1f%%      |     %5.1f/100    |   %2d / 20 stud   |   %2d / 20 stud   |\n",
           sum_att_pct / NUM_STUDENTS, sum_marks_avg / NUM_STUDENTS, cnt_safe, cnt_warn);
    printf("+------------------+------------------+------------------+------------------+\n");
    printf("|   RISK (< 75%%)   |   TOTAL HELD     |     HIGHEST      |      LOWEST      |\n");
    printf("|   %2d / 20 stud   |   %3d classes    | %-11s %4.1f%%| %-11s %4.1f%%|\n",
           cnt_risk, sums[0].total_held,
           STUDENTS[best_idx].name, best_pct,
           STUDENTS[worst_idx].name, worst_pct);
    printf("+------------------+------------------+------------------+------------------+\n");

    /* Horizontal Bar Chart: 20 Students */
    printf("\n[CHART 1] STUDENT OVERALL ATTENDANCE %% (Bars: # >=85%%, = 75-84%%, ! <75%%)\n");
    printf("No Student Name    0%%        25%%       50%%        75%%  85%%   100%%\n");
    printf("-- --------------  +---------+---------+----------+----+------+   Pct   Stat\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        printf("%2d %-14s  ", i + 1, STUDENTS[i].name);
        print_gated_bar(sums[i].overall_pct);
        printf(" %5.1f%% [%s]\n", sums[i].overall_pct, status_label(sums[i].overall_pct));
    }

    printf("-- --------------  +---------+---------+----------+----+------+   Pct   Stat\n");
    printf("                   0%%        25%%       50%%        75%%  85%%   100%%\n");

    /* Horizontal Bar Chart: 7 Subjects Average Attendance & Marks */
    printf("\n[CHART 2] SUBJECT-WISE AVERAGE ATTENDANCE %% & MARKS (20 Students)\n");
    print_rule('-', 79);
    printf("Code  Subject Name          Att %% Bar (0-100%%)       Att%%  Marks  Marks Bar\n");
    print_rule('-', 79);

    for (j = 0; j < NUM_SUBJECTS; j++) {
        int tot_att = 0, tot_mk = 0;
        double avg_att_s, avg_mk_s;
        char fill_ch;

        for (i = 0; i < NUM_STUDENTS; i++) {
            tot_att += STUDENTS[i].attended[j];
            tot_mk  += STUDENTS[i].marks[j];
        }
        avg_att_s = calc_pct(tot_att, SUBJECTS[j].total_held * NUM_STUDENTS);
        avg_mk_s  = (double)tot_mk / (double)NUM_STUDENTS;

        if (avg_att_s + 1e-9 >= 85.0)      fill_ch = '#';
        else if (avg_att_s + 1e-9 >= 75.0) fill_ch = '=';
        else                               fill_ch = '!';

        printf("%-4s  %-21s ", SUBJECTS[j].code, SUBJECTS[j].name);
        print_simple_bar(avg_att_s, SUBJ_BAR, fill_ch);
        printf(" %5.1f%%  %5.1f ", avg_att_s, avg_mk_s);
        print_simple_bar(avg_mk_s, 10, '*');
        putchar('\n');
    }
    print_rule('-', 79);

    /* Attendance Distribution Histogram */
    printf("\n[CHART 3] ATTENDANCE DISTRIBUTION HISTOGRAM (n = 20 Students)\n");
    print_rule('-', 79);
    for (i = 0; i < 4; i++) {
        double share = (double)bucket[i] * 100.0 / (double)NUM_STUDENTS;
        int bar_len = bucket[i] * 2; /* up to 40 chars */
        int k;
        char ch = (i == 3) ? '#' : (i == 2 ? '=' : '!');

        printf("  %s | ", bucket_labels[i]);
        for (k = 0; k < bar_len; k++) putchar(ch);
        printf(" %2d student%s (%4.1f%%)\n",
               bucket[i], (bucket[i] == 1 ? " " : "s"), share);
    }
    print_rule('-', 79);
}

/* ============================================================================
 * 3. Excel-Like Spreadsheet Views
 * ============================================================================ */

static void show_excel_marks_sheet(void) {
    int i, j;
    int col_sum[NUM_SUBJECTS] = { 0 };
    int col_min[NUM_SUBJECTS];
    int col_max[NUM_SUBJECTS];
    int grand_sum = 0, grand_min = 10000, grand_max = -1;
    double avg_sum = 0.0;

    for (j = 0; j < NUM_SUBJECTS; j++) {
        col_min[j] = 101;
        col_max[j] = -1;
    }

    print_banner("EXCEL SHEET 1: MARKS MATRIX (OUT OF 100 PER SUBJECT)");

    printf("+---+---------+----------------+-----+-----+-----+-----+-----+-----+-----+------+------+-----+\n");
    printf("| # | A:Roll  | B:Student Name |C:DSA| D:OS|E:DBM| F:CN| G:DM| H:SE|I:DLD|J:Tot |K:Avg |L:Grd|\n");
    printf("+---+---------+----------------+-----+-----+-----+-----+-----+-----+-----+------+------+-----+\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        StudentSummary s;
        compute_student_summary(&STUDENTS[i], &s);

        printf("|%2d | %-7s | %-14s ", i + 1, STUDENTS[i].roll, STUDENTS[i].name);
        for (j = 0; j < NUM_SUBJECTS; j++) {
            int m = STUDENTS[i].marks[j];
            printf("| %3d ", m);
            col_sum[j] += m;
            if (m < col_min[j]) col_min[j] = m;
            if (m > col_max[j]) col_max[j] = m;
        }
        grand_sum += s.total_marks;
        if (s.total_marks < grand_min) grand_min = s.total_marks;
        if (s.total_marks > grand_max) grand_max = s.total_marks;
        avg_sum += s.avg_marks;

        printf("| %4d |%5.1f | %s  |\n", s.total_marks, s.avg_marks, grade_from_avg(s.avg_marks));
    }

    printf("+---+---------+----------------+-----+-----+-----+-----+-----+-----+-----+------+------+-----+\n");
    printf("|   | SUMMARY | AVERAGE        ");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        printf("|%4.1f ", (double)col_sum[j] / NUM_STUDENTS);
    }
    printf("|%5.1f |%5.1f | %s  |\n",
           (double)grand_sum / NUM_STUDENTS,
           avg_sum / NUM_STUDENTS,
           grade_from_avg(avg_sum / NUM_STUDENTS));

    printf("|   | SUMMARY | MINIMUM        ");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        printf("| %3d ", col_min[j]);
    }
    printf("| %4d |%5.1f | %s  |\n",
           grand_min, (double)grand_min / NUM_SUBJECTS,
           grade_from_avg((double)grand_min / NUM_SUBJECTS));

    printf("|   | SUMMARY | MAXIMUM        ");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        printf("| %3d ", col_max[j]);
    }
    printf("| %4d |%5.1f | %s  |\n",
           grand_max, (double)grand_max / NUM_SUBJECTS,
           grade_from_avg((double)grand_max / NUM_SUBJECTS));
    printf("+---+---------+----------------+-----+-----+-----+-----+-----+-----+-----+------+------+-----+\n");
    printf("  Note: Column E header 'E:DBM' = DBMS (Database Management). Max Total = %d.\n",
           NUM_SUBJECTS * 100);
}

static void show_excel_attendance_sheet(void) {
    int i, j;
    int col_att[NUM_SUBJECTS] = { 0 };
    int grand_att = 0, grand_held = 0;

    print_banner("EXCEL SHEET 2: SUBJECT-WISE ATTENDANCE PERCENTAGE (%)");

    printf("+---+---------+----------------+------+------+------+------+------+------+------+-------+------+------+\n");
    printf("| # | A:Roll  | B:Student Name |C:DSA | D:OS |E:DBMS| F:CN | G:DM | H:SE |I:DLD |J:A/H  |K:Ovr%%|L:Stat|\n");
    printf("+---+---------+----------------+------+------+------+------+------+------+------+-------+------+------+\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        StudentSummary s;
        compute_student_summary(&STUDENTS[i], &s);

        printf("|%2d | %-7s | %-14s ", i + 1, STUDENTS[i].roll, STUDENTS[i].name);
        for (j = 0; j < NUM_SUBJECTS; j++) {
            double p = calc_pct(STUDENTS[i].attended[j], SUBJECTS[j].total_held);
            printf("|%5.1f ", p);
            col_att[j] += STUDENTS[i].attended[j];
        }
        grand_att  += s.total_attended;
        grand_held += s.total_held;

        printf("|%3d/%-3d|%5.1f%%| %s |\n",
               s.total_attended, s.total_held, s.overall_pct, status_label(s.overall_pct));
    }

    printf("+---+---------+----------------+------+------+------+------+------+------+------+-------+------+------+\n");
    printf("|   | SUMMARY | CLASS HELD     ");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        printf("|  %3d ", SUBJECTS[j].total_held);
    }
    printf("|  %3d  |  --  |  --  |\n", grand_held / NUM_STUDENTS);

    printf("|   | SUMMARY | AVERAGE ATT %%  ");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        double p = calc_pct(col_att[j], SUBJECTS[j].total_held * NUM_STUDENTS);
        printf("|%5.1f ", p);
    }
    {
        double ovr = calc_pct(grand_att, grand_held);
        printf("|%3d/%-3d|%5.1f%%| %s |\n",
               grand_att / NUM_STUDENTS, grand_held / NUM_STUDENTS, ovr, status_label(ovr));
    }
    printf("+---+---------+----------------+------+------+------+------+------+------+------+-------+------+------+\n");
}

static void show_excel_margin_sheet(void) {
    int i;
    char m75[16], m85[16];

    print_banner("EXCEL SHEET 3: ATTENDANCE MARGIN SHEET (75% & 85% TARGETS)");

    printf("+---+---------+----------------+------+------+-------+----------+----------+------+------+\n");
    printf("| # | A:Roll  | B:Student Name |C:Held|D:Att |E:Att%% |F:75%% Act |G:85%% Act |H:Mark|I:Stat|\n");
    printf("+---+---------+----------------+------+------+-------+----------+----------+------+------+\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        StudentSummary s;
        compute_student_summary(&STUDENTS[i], &s);

        format_margin_short(s.meets_75, s.can_miss_75, s.need_attend_75, m75, sizeof(m75));
        format_margin_short(s.meets_85, s.can_miss_85, s.need_attend_85, m85, sizeof(m85));

        printf("|%2d | %-7s | %-14s | %4d | %4d |%5.1f%% | %-8s | %-8s |%5.1f | %s |\n",
               i + 1, STUDENTS[i].roll, STUDENTS[i].name,
               s.total_held, s.total_attended, s.overall_pct,
               m75, m85, s.avg_marks, status_label(s.overall_pct));
    }

    printf("+---+---------+----------------+------+------+-------+----------+----------+------+------+\n");
    printf("  Legend: 'Miss X' = safely bunk X classes | 'Need X' = must attend X consecutive.\n");
}

/* ============================================================================
 * 4. Individual Student Report Card & Full 140-Row Table
 * ============================================================================ */

static void show_student_report_card(int idx) {
    StudentSummary s;
    int j;
    char m75[16], m85[16];

    if (idx < 0 || idx >= NUM_STUDENTS) {
        printf("  Invalid student number.\n");
        return;
    }

    compute_student_summary(&STUDENTS[idx], &s);
    print_banner("STUDENT REPORT CARD (7 SUBJECTS + ATTENDANCE MARGINS)");
    printf("  Roll No : %s   |   Name : %s   |   Overall : %.2f%% [%s]   |   Avg Marks : %.1f (%s)\n\n",
           STUDENTS[idx].roll, STUDENTS[idx].name, s.overall_pct,
           status_label(s.overall_pct), s.avg_marks, grade_from_avg_csv(s.avg_marks));

    printf("+---+------+-----------------------+------+------+------+-------+----------+----------+------+\n");
    printf("| # |A:Code| B:Subject Name        |C:Mark|D:Held|E:Att |F:Att%% |G:75%% Act |H:85%% Act |I:Stat|\n");
    printf("+---+------+-----------------------+------+------+------+-------+----------+----------+------+\n");

    for (j = 0; j < NUM_SUBJECTS; j++) {
        int held = SUBJECTS[j].total_held;
        int att  = STUDENTS[idx].attended[j];
        double p = calc_pct(att, held);
        int c75, n75, ok75, c85, n85, ok85;

        ok75 = calc_margin(held, att, TARGET_MIN,  &c75, &n75);
        ok85 = calc_margin(held, att, TARGET_HIGH, &c85, &n85);
        format_margin_short(ok75, c75, n75, m75, sizeof(m75));
        format_margin_short(ok85, c85, n85, m85, sizeof(m85));

        printf("|%2d | %-4s | %-21s | %4d | %4d | %4d |%5.1f%% | %-8s | %-8s | %s |\n",
               j + 1, SUBJECTS[j].code, SUBJECTS[j].name,
               STUDENTS[idx].marks[j], held, att, p,
               m75, m85, status_label(p));
    }

    format_margin_short(s.meets_75, s.can_miss_75, s.need_attend_75, m75, sizeof(m75));
    format_margin_short(s.meets_85, s.can_miss_85, s.need_attend_85, m85, sizeof(m85));

    printf("+---+------+-----------------------+------+------+------+-------+----------+----------+------+\n");
    printf("|   | OVR  | TOTAL / OVERALL       | %4d | %4d | %4d |%5.1f%% | %-8s | %-8s | %s |\n",
           s.total_marks, s.total_held, s.total_attended, s.overall_pct,
           m75, m85, status_label(s.overall_pct));
    printf("+---+------+-----------------------+------+------+------+-------+----------+----------+------+\n");

    printf("\n  SUBJECT ATTENDANCE BAR CHART   0%%        25%%       50%%        75%%  85%%   100%%\n");
    printf("  ---------------------------  +---------+---------+----------+----+------+\n");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        double p = calc_pct(STUDENTS[idx].attended[j], SUBJECTS[j].total_held);
        printf("  %-4s (%3d/%-3d)  Mk:%3d       ",
               SUBJECTS[j].code, STUDENTS[idx].attended[j], SUBJECTS[j].total_held,
               STUDENTS[idx].marks[j]);
        print_gated_bar(p);
        printf(" %5.1f%%\n", p);
    }
}

static void run_student_picker(void) {
    int i, choice;
    print_banner("SELECT A STUDENT (1-20)");
    for (i = 0; i < NUM_STUDENTS; i++) {
        printf("  %2d. %-7s %-14s", i + 1, STUDENTS[i].roll, STUDENTS[i].name);
        if ((i + 1) % 2 == 0) putchar('\n');
        else printf("      ");
    }
    putchar('\n');
    if (read_int_prompt("  Enter student number (1-20): ", &choice) &&
        choice >= 1 && choice <= NUM_STUDENTS) {
        show_student_report_card(choice - 1);
    } else {
        printf("  Invalid selection.\n");
    }
}

static void show_all_detailed_rows(void) {
    int i, j, row = 1;
    char m75[16], m85[16];

    print_banner("EXCEL SHEET 5: ALL 140 RECORDS (20 STUDENTS x 7 SUBJECTS)");
    printf("+----+---------+----------------+------+----+----+----+------+--------+--------+----+\n");
    printf("|Row |A:Roll   |B:Student Name  |C:Subj|D:Mk|E:Hl|F:At|G:Pct%%|H:75%%   |I:85%%   |J:St|\n");
    printf("+----+---------+----------------+------+----+----+----+------+--------+--------+----+\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        for (j = 0; j < NUM_SUBJECTS; j++) {
            int held = SUBJECTS[j].total_held;
            int att  = STUDENTS[i].attended[j];
            double p = calc_pct(att, held);
            int c75, n75, ok75, c85, n85, ok85;

            ok75 = calc_margin(held, att, TARGET_MIN,  &c75, &n75);
            ok85 = calc_margin(held, att, TARGET_HIGH, &c85, &n85);
            format_margin_short(ok75, c75, n75, m75, sizeof(m75));
            format_margin_short(ok85, c85, n85, m85, sizeof(m85));

            printf("|%3d | %-7s | %-14s | %-4s |%3d | %2d | %2d |%5.1f |%-8s|%-8s|%s|\n",
                   row++, STUDENTS[i].roll, STUDENTS[i].name,
                   SUBJECTS[j].code, STUDENTS[i].marks[j],
                   held, att, p, m75, m85, status_label(p));
        }
        if (i < NUM_STUDENTS - 1) {
            printf("+----+---------+----------------+------+----+----+----+------+--------+--------+----+\n");
        }
    }
    printf("+----+---------+----------------+------+----+----+----+------+--------+--------+----+\n");
}

/* ============================================================================
 * 5. Excel-Ready CSV Exporter
 * ============================================================================ */

static int export_csv_files(void) {
    FILE *fp_sum, *fp_det;
    int i, j;

    /* File 1: Summary Matrix (20 students, Excel-ready) */
    fp_sum = fopen("attendance_summary.csv", "w");
    if (!fp_sum) {
        printf("  Error: Could not create attendance_summary.csv\n");
        return 0;
    }

    fprintf(fp_sum, "Roll,Student Name");
    for (j = 0; j < NUM_SUBJECTS; j++) {
        fprintf(fp_sum, ",%s_Marks,%s_Held,%s_Attended,%s_Att%%",
                SUBJECTS[j].code, SUBJECTS[j].code, SUBJECTS[j].code, SUBJECTS[j].code);
    }
    fprintf(fp_sum, ",Total_Marks,Avg_Marks,Grade,Total_Held,Total_Attended,Overall_Att%%,"
                    "Status,75%%_Action,75%%_Classes,85%%_Action,85%%_Classes\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        StudentSummary s;
        compute_student_summary(&STUDENTS[i], &s);

        fprintf(fp_sum, "%s,%s", STUDENTS[i].roll, STUDENTS[i].name);
        for (j = 0; j < NUM_SUBJECTS; j++) {
            double p = calc_pct(STUDENTS[i].attended[j], SUBJECTS[j].total_held);
            fprintf(fp_sum, ",%d,%d,%d,%.2f",
                    STUDENTS[i].marks[j], SUBJECTS[j].total_held,
                    STUDENTS[i].attended[j], p);
        }
        fprintf(fp_sum, ",%d,%.2f,%s,%d,%d,%.2f,%s,%s,%d,%s,%d\n",
                s.total_marks, s.avg_marks, grade_from_avg_csv(s.avg_marks),
                s.total_held, s.total_attended, s.overall_pct,
                status_label(s.overall_pct),
                s.meets_75 ? "Can Miss" : "Must Attend",
                s.meets_75 ? s.can_miss_75 : s.need_attend_75,
                s.meets_85 ? "Can Miss" : "Must Attend",
                s.meets_85 ? s.can_miss_85 : s.need_attend_85);
    }
    fclose(fp_sum);

    /* File 2: Detailed Pivot-Ready Sheet (140 rows = 20 students x 7 subjects) */
    fp_det = fopen("attendance_detailed.csv", "w");
    if (!fp_det) {
        printf("  Error: Could not create attendance_detailed.csv\n");
        return 0;
    }

    fprintf(fp_det, "Roll,Student Name,Subject Code,Subject Name,Marks,Held,Attended,"
                    "Attendance %%,Status,75%%_Action,75%%_Classes,85%%_Action,85%%_Classes\n");

    for (i = 0; i < NUM_STUDENTS; i++) {
        for (j = 0; j < NUM_SUBJECTS; j++) {
            int held = SUBJECTS[j].total_held;
            int att  = STUDENTS[i].attended[j];
            double p = calc_pct(att, held);
            int c75, n75, ok75, c85, n85, ok85;

            ok75 = calc_margin(held, att, TARGET_MIN,  &c75, &n75);
            ok85 = calc_margin(held, att, TARGET_HIGH, &c85, &n85);

            fprintf(fp_det, "%s,%s,%s,%s,%d,%d,%d,%.2f,%s,%s,%d,%s,%d\n",
                    STUDENTS[i].roll, STUDENTS[i].name,
                    SUBJECTS[j].code, SUBJECTS[j].name,
                    STUDENTS[i].marks[j], held, att, p,
                    status_label(p),
                    ok75 ? "Can Miss" : "Must Attend", ok75 ? c75 : n75,
                    ok85 ? "Can Miss" : "Must Attend", ok85 ? c85 : n85);
        }
    }
    fclose(fp_det);

    print_banner("CSV EXPORT COMPLETE (OPEN DIRECTLY IN EXCEL / GOOGLE SHEETS)");
    printf("  1. attendance_summary.csv  (20 students x 7 subjects matrix + margins)\n");
    printf("  2. attendance_detailed.csv (140 pivot-ready rows: 20 x 7)\n");
    return 1;
}

/* ============================================================================
 * Main Menu & CLI Entry Point
 * ============================================================================ */

static void show_all_reports(void) {
    show_dashboard();
    show_excel_marks_sheet();
    show_excel_attendance_sheet();
    show_excel_margin_sheet();
    export_csv_files();
}

static void print_menu(void) {
    print_banner("ATTENDANCE MARGIN CALCULATOR & STUDENT DASHBOARD");
    printf("  Dataset Loaded: %d Students | %d Subjects | Targets: %d%% & %d%%\n",
           NUM_STUDENTS, NUM_SUBJECTS, TARGET_MIN, TARGET_HIGH);
    print_rule('-', 79);
    printf("  1. Attendance Margin Calculator (enter Held & Attended)\n");
    printf("  2. Visual Bar Chart Dashboard   (20 students + 7 subjects + histogram)\n");
    printf("  3. Excel-Like Spreadsheet Views (Marks, Attendance%% & Margin Sheets)\n");
    printf("  4. Student Report Card          (Pick 1-20: all 7 subjects + bars)\n");
    printf("  5. Full 140-Row Excel Sheet     (Every student x every subject)\n");
    printf("  6. Export Excel CSV Files       (summary + detailed .csv)\n");
    printf("  7. Run Full Report + Export CSV (Options 2 + 3 + 6)\n");
    printf("  0. Exit\n");
    print_rule('-', 79);
}

int main(int argc, char *argv[]) {
    int choice;

    /* Command-line shortcuts */
    if (argc >= 2) {
        if (strcmp(argv[1], "--all") == 0 || strcmp(argv[1], "--demo") == 0) {
            show_all_reports();
            return 0;
        }
        if (strcmp(argv[1], "--calc") == 0 && (argc == 4 || argc == 5)) {
            int held    = atoi(argv[2]);
            int att     = atoi(argv[3]);
            int planned = (argc == 5) ? atoi(argv[4]) : 0;
            show_calculator_report(held, att, planned);
            return 0;
        }
        printf("Usage:\n");
        printf("  %s                          Interactive menu\n", argv[0]);
        printf("  %s --all                    Full dashboard + Excel sheets + CSV export\n", argv[0]);
        printf("  %s --calc <held> <att> [lv] Margin calc (optional planned absences)\n", argv[0]);
        return 1;
    }

    for (;;) {
        print_menu();
        if (!read_int_prompt("  Select option (0-7): ", &choice)) {
            printf("\n  Exiting.\n");
            break;
        }

        switch (choice) {
            case 1:
                run_interactive_calculator();
                break;
            case 2:
                show_dashboard();
                pause_enter();
                break;
            case 3:
                show_excel_marks_sheet();
                show_excel_attendance_sheet();
                show_excel_margin_sheet();
                pause_enter();
                break;
            case 4:
                run_student_picker();
                pause_enter();
                break;
            case 5:
                show_all_detailed_rows();
                pause_enter();
                break;
            case 6:
                export_csv_files();
                pause_enter();
                break;
            case 7:
                show_all_reports();
                pause_enter();
                break;
            case 0:
                printf("\n  Goodbye!\n");
                return 0;
            default:
                printf("  Please choose a number from 0 to 7.\n");
                break;
        }
    }

    return 0;
}
