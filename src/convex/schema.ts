import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v, Infer } from "convex/values";

// Default user roles
export const ROLES = {
  ADMIN: "admin",
  USER: "user", 
  MEMBER: "member",
  DOCTOR: "doctor",
  THERAPIST: "therapist",
  DIETITIAN: "dietitian",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
  v.literal(ROLES.DOCTOR),
  v.literal(ROLES.THERAPIST),
  v.literal(ROLES.DIETITIAN),
);
export type Role = Infer<typeof roleValidator>;

// Ayurvedic Prakriti types
export const prakritiValidator = v.union(
  v.object({
    vata: v.number(),
    pitta: v.number(),
    kapha: v.number(),
  }),
  v.string(),
);

// Exercise types
export const EXERCISE_TYPES = {
  STRENGTH: "strength",
  CARDIO: "cardio",
  FLEXIBILITY: "flexibility",
  BALANCE: "balance",
} as const;

export const exerciseTypeValidator = v.union(
  v.literal(EXERCISE_TYPES.STRENGTH),
  v.literal(EXERCISE_TYPES.CARDIO),
  v.literal(EXERCISE_TYPES.FLEXIBILITY),
  v.literal(EXERCISE_TYPES.BALANCE),
);
export type ExerciseType = Infer<typeof exerciseTypeValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Patients
    patients: defineTable({
      // Personal
      name: v.string(),
      age: v.number(),
      gender: v.union(v.literal("male"), v.literal("female"), v.literal("other")),
      contact: v.string(),
      email: v.optional(v.string()),
      address: v.string(),
      emergencyContact: v.string(),

      // Metrics
      height: v.number(),
      weight: v.number(),
      bmi: v.optional(v.number()),
      bmiCategory: v.optional(v.string()),

      // Medical
      bloodPressure: v.optional(v.string()),
      medicalHistory: v.array(v.string()),
      currentMedications: v.array(v.string()),
      allergies: v.array(v.string()),

      // Ayurvedic
      prakriti: prakritiValidator,
      vikriti: v.optional(prakritiValidator),
      dominantDosha: v.string(),
      constitutionType: v.string(),

      // Goals & preferences
      healthGoals: v.array(v.string()),
      workSchedule: v.string(),
      preferredSessionTime: v.string(),

      // Relations
      doctorId: v.id("users"),
      assignedTherapistId: v.optional(v.id("therapists")),
      assignedDietitianId: v.optional(v.id("dietitians")),

      // Status
      isActive: v.boolean(),
    })
      .index("by_doctorId", ["doctorId"]),

    // Therapists
    therapists: defineTable({
      userId: v.optional(v.id("users")),
      name: v.string(),
      specialization: v.array(v.string()),
      experience: v.number(),
      bio: v.string(),
      contact: v.string(),
      isAvailable: v.boolean(),
      imageUrl: v.optional(v.string()),
      rating: v.optional(v.number()),
      totalSessions: v.number(),
      hourlyRate: v.optional(v.number()),
    })
      .index("by_isAvailable", ["isAvailable"])
      .index("by_userId", ["userId"]),

    // Dietitians
    dietitians: defineTable({
      userId: v.optional(v.id("users")),
      name: v.string(),
      specialization: v.array(v.string()),
      experience: v.number(),
      bio: v.string(),
      contact: v.string(),
      isAvailable: v.boolean(),
      imageUrl: v.optional(v.string()),
      rating: v.optional(v.number()),
      maxPatientsPerDay: v.number(),
      currentPatientCount: v.number(),
    })
      .index("by_isAvailable", ["isAvailable"])
      .index("by_userId", ["userId"]),

    // Therapy sessions
    therapy_sessions: defineTable({
      patientId: v.id("patients"),
      therapistId: v.id("therapists"),
      doctorId: v.id("users"),
      sessionDate: v.string(), // YYYY-MM-DD
      timeSlot: v.string(), // e.g. 10:00-11:00
      sessionType: v.string(),
      status: v.union(
        v.literal("scheduled"),
        v.literal("completed"),
        v.literal("cancelled"),
        v.literal("no_show"),
      ),
      notes: v.optional(v.string()),
      rating: v.optional(v.number()),
    })
      .index("by_therapistId", ["therapistId"]) 
      .index("by_therapistId_and_sessionDate", ["therapistId", "sessionDate"])
      .index("by_sessionDate", ["sessionDate"]),

    // Dietitian assignments
    dietitian_assignments: defineTable({
      patientId: v.id("patients"),
      dietitianId: v.id("dietitians"),
      doctorId: v.id("users"),
      assignedDate: v.string(), // YYYY-MM-DD
      status: v.union(
        v.literal("active"),
        v.literal("completed"),
        v.literal("cancelled"),
      ),
      notes: v.optional(v.string()),
      dietPlan: v.optional(v.string()),
    })
      .index("by_dietitianId", ["dietitianId"]),

    // Appointments (general)
    appointments: defineTable({
      patientId: v.id("users"),
      doctorId: v.id("users"),
      appointmentDate: v.string(),
      timeSlot: v.union(v.string(), v.number()),
      status: v.union(
        v.literal("scheduled"),
        v.literal("completed"),
        v.literal("cancelled"),
        v.literal("no_show"),
        v.literal("confirmed"),
        v.literal("pending"),
      ),
      notes: v.optional(v.string()),
    })
      .index("by_doctorId", ["doctorId"]) 
      .index("by_patientId", ["patientId"]),

    // Practitioners (general term for therapists/dietitians)
    practitioners: defineTable({
      userId: v.optional(v.id("users")),
      name: v.string(),
      type: v.union(v.literal("therapist"), v.literal("dietitian")),
      specialization: v.array(v.string()),
      experience: v.number(),
      bio: v.string(),
      contact: v.string(),
      isAvailable: v.boolean(),
      isVerified: v.optional(v.boolean()),
      imageUrl: v.optional(v.string()),
      rating: v.optional(v.number()),
      totalSessions: v.number(),
      hourlyRate: v.optional(v.number()),
      clinicAddress: v.optional(v.string()),
    })
      .index("by_isAvailable", ["isAvailable"])
      .index("by_userId", ["userId"])
      .index("by_type", ["type"]),

    // OTP Sessions for practitioner auth flow
    otp_sessions: defineTable({
      email: v.string(),
      otpCode: v.string(),
      expiresAt: v.number(),
      attemptsCount: v.number(),
      isVerified: v.boolean(),
      role: v.optional(v.string()), // Change to string to allow any role
    })
      .index("by_email", ["email"]),

    // Sessions for therapist dashboard quick queries (lightweight)
    sessions: defineTable({
      therapistUserId: v.string(),
      patientId: v.id("patients"),
      timeSlot: v.string(),
      sessionDate: v.string(),
      status: v.union(
        v.literal("scheduled"),
        v.literal("completed"),
        v.literal("cancelled"),
        v.literal("assigned"),
      ),
    })
      .index("by_therapistUserId", ["therapistUserId"]) 
      .index("by_sessionDate", ["sessionDate"]) 
      .index("by_patientId", ["patientId"]),

    // Exercise tables (maintained for backward compatibility)
    exercises: defineTable({
      name: v.string(),
      description: v.optional(v.string()),
      type: exerciseTypeValidator,
      muscleGroups: v.array(v.string()),
      instructions: v.optional(v.string()),
      imageUrl: v.optional(v.string()),
      isCustom: v.boolean(),
      userId: v.optional(v.id("users")),
    })
      .index("by_type", ["type"])
      .index("by_user", ["userId"])
      .index("by_custom", ["isCustom"]),

    workoutTemplates: defineTable({
      name: v.string(),
      description: v.optional(v.string()),
      userId: v.id("users"),
      isPublic: v.boolean(),
      estimatedDuration: v.optional(v.number()),
      difficulty: v.optional(v.union(
        v.literal("beginner"),
        v.literal("intermediate"),
        v.literal("advanced")
      )),
    })
      .index("by_user", ["userId"])
      .index("by_public", ["isPublic"]),

    workoutTemplateExercises: defineTable({
      workoutTemplateId: v.id("workoutTemplates"),
      exerciseId: v.id("exercises"),
      order: v.number(),
      sets: v.number(),
      reps: v.optional(v.number()),
      duration: v.optional(v.number()),
      weight: v.optional(v.number()),
      restTime: v.optional(v.number()),
      notes: v.optional(v.string()),
    })
      .index("by_template", ["workoutTemplateId"])
      .index("by_template_and_order", ["workoutTemplateId", "order"]),

    workoutSessions: defineTable({
      userId: v.id("users"),
      workoutTemplateId: v.optional(v.id("workoutTemplates")),
      name: v.string(),
      date: v.string(),
      startTime: v.optional(v.number()),
      endTime: v.optional(v.number()),
      duration: v.optional(v.number()),
      notes: v.optional(v.string()),
      completed: v.boolean(),
    })
      .index("by_user", ["userId"])
      .index("by_user_and_date", ["userId", "date"]) 
      .index("by_date", ["date"]),

    workoutSessionExercises: defineTable({
      workoutSessionId: v.id("workoutSessions"),
      exerciseId: v.id("exercises"),
      order: v.number(),
      sets: v.array(v.object({
        reps: v.optional(v.number()),
        weight: v.optional(v.number()),
        duration: v.optional(v.number()),
        completed: v.boolean(),
        restTime: v.optional(v.number()),
      })),
      notes: v.optional(v.string()),
    })
      .index("by_session", ["workoutSessionId"]) 
      .index("by_session_and_order", ["workoutSessionId", "order"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;