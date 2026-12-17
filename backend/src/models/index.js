import { DataTypes as T } from 'sequelize'
import { sequelize } from '../config/database.js'

const def = (name, attrs, options = {}) => sequelize.define(name, attrs, { tableName: options.tableName, timestamps: options.timestamps ?? true, ...options })

/* ───────── Utilizadores ───────── */
export const User = def('User', {
  name: { type: T.STRING(120), allowNull: false },
  email: { type: T.STRING(160), allowNull: false, unique: true },
  passwordHash: { type: T.STRING(100), allowNull: false },
  phone: { type: T.STRING(30), allowNull: false, defaultValue: '' },
  birth: { type: T.DATEONLY, allowNull: true },
  gender: { type: T.STRING(20), allowNull: false, defaultValue: '' },
  role: { type: T.ENUM('user', 'coach', 'admin'), allowNull: false, defaultValue: 'user' },
}, { tableName: 'users' })

export const Profile = def('Profile', {
  city: { type: T.STRING(120), allowNull: false, defaultValue: '' },
  bio: { type: T.STRING(200), allowNull: false, defaultValue: '' },
  goal: { type: T.STRING(60), allowNull: false, defaultValue: '' },
  level: { type: T.STRING(30), allowNull: false, defaultValue: '' },
  place: { type: T.STRING(30), allowNull: false, defaultValue: '' },
  days: { type: T.JSON, allowNull: false, defaultValue: [] },
  minutes: { type: T.INTEGER, allowNull: false, defaultValue: 45 },
  wellbeing: { type: T.JSON, allowNull: false, defaultValue: [] },
  sleepGoal: { type: T.FLOAT, allowNull: false, defaultValue: 8 },
  onboarded: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'profiles' })

export const InitialAssessment = def('InitialAssessment', {
  data: { type: T.JSON, allowNull: false },
  consentAt: { type: T.DATE, allowNull: false },
}, { tableName: 'initial_assessments', indexes: [{ unique: true, fields: ['UserId'] }] })

/* ───────── Treinos ───────── */
export const Plan = def('Plan', {
  key: { type: T.STRING(20), allowNull: false, unique: true },
  name: { type: T.STRING(120), allowNull: false },
  focus: { type: T.STRING(60), allowNull: false },
  level: { type: T.STRING(40), allowNull: false },
  duration: { type: T.INTEGER, allowNull: false },
  kcal: { type: T.INTEGER, allowNull: false },
  image: { type: T.STRING(400), allowNull: false },
}, { tableName: 'plans', timestamps: false })

export const Exercise = def('Exercise', {
  ref: { type: T.STRING(20), allowNull: false },
  name: { type: T.STRING(120), allowNull: false },
  muscle: { type: T.ENUM('Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio'), allowNull: false },
  sets: { type: T.INTEGER, allowNull: false },
  reps: { type: T.STRING(20), allowNull: false },
  rest: { type: T.INTEGER, allowNull: false },
  image: { type: T.STRING(400), allowNull: false },
  tip: { type: T.STRING(240), allowNull: false },
  position: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'exercises', timestamps: false })

export const WorkoutLog = def('WorkoutLog', {
  ref: { type: T.STRING(40), allowNull: false },
  planKey: { type: T.STRING(20), allowNull: false },
  planName: { type: T.STRING(120), allowNull: false },
  date: { type: T.DATEONLY, allowNull: false },
  duration: { type: T.INTEGER, allowNull: false },
  kcal: { type: T.INTEGER, allowNull: false },
  notes: { type: T.STRING(300), allowNull: true },
}, { tableName: 'workout_logs', indexes: [{ unique: true, fields: ['UserId', 'ref'] }, { fields: ['UserId', 'date'] }] })

export const ActivityDay = def('ActivityDay', {
  date: { type: T.DATEONLY, allowNull: false },
  minutes: { type: T.INTEGER, allowNull: false },
  kcal: { type: T.INTEGER, allowNull: false },
}, { tableName: 'activity_days', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'date'] }] })

/* ───────── Nutrição ───────── */
export const Food = def('Food', {
  ref: { type: T.STRING(20), allowNull: false },
  name: { type: T.STRING(120), allowNull: false },
  unit: { type: T.STRING(40), allowNull: false },
  kcal: { type: T.INTEGER, allowNull: false },
  p: { type: T.FLOAT, allowNull: false },
  c: { type: T.FLOAT, allowNull: false },
  f: { type: T.FLOAT, allowNull: false },
}, { tableName: 'foods', timestamps: false })

export const MealItem = def('MealItem', {
  ref: { type: T.STRING(60), allowNull: false },
  date: { type: T.DATEONLY, allowNull: false },
  meal: { type: T.ENUM('breakfast', 'lunch', 'snack', 'dinner'), allowNull: false },
  name: { type: T.STRING(120), allowNull: false },
  qty: { type: T.INTEGER, allowNull: false },
  unit: { type: T.STRING(40), allowNull: false },
  kcal: { type: T.INTEGER, allowNull: false },
  p: { type: T.FLOAT, allowNull: false },
  c: { type: T.FLOAT, allowNull: false },
  f: { type: T.FLOAT, allowNull: false },
}, { tableName: 'meal_items', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'ref'] }, { fields: ['UserId', 'date'] }] })

export const DailyNutrition = def('DailyNutrition', {
  date: { type: T.DATEONLY, allowNull: false },
  kcal: { type: T.INTEGER, allowNull: false },
  p: { type: T.INTEGER, allowNull: false },
  c: { type: T.INTEGER, allowNull: false },
  f: { type: T.INTEGER, allowNull: false },
}, { tableName: 'daily_nutrition', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'date'] }] })

export const WaterLog = def('WaterLog', {
  date: { type: T.DATEONLY, allowNull: false },
  glasses: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'water_logs', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'date'] }] })

/* ───────── Progresso ───────── */
export const WeightLog = def('WeightLog', {
  date: { type: T.DATEONLY, allowNull: false },
  kg: { type: T.FLOAT, allowNull: false },
}, { tableName: 'weight_logs', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'date'] }] })

export const Measure = def('Measure', {
  name: { type: T.STRING(40), allowNull: false },
  startValue: { type: T.FLOAT, allowNull: false },
  currentValue: { type: T.FLOAT, allowNull: false },
  unit: { type: T.STRING(10), allowNull: false, defaultValue: 'cm' },
}, { tableName: 'measures', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'name'] }] })

export const Achievement = def('Achievement', {
  key: { type: T.STRING(10), allowNull: false, unique: true },
  title: { type: T.STRING(80), allowNull: false },
  description: { type: T.STRING(160), allowNull: false },
  goal: { type: T.INTEGER, allowNull: false },
}, { tableName: 'achievements', timestamps: false })

/* ───────── Hábitos e descanso ───────── */
export const Habit = def('Habit', {
  ref: { type: T.STRING(40), allowNull: false },
  name: { type: T.STRING(120), allowNull: false },
  time: { type: T.STRING(40), allowNull: false, defaultValue: 'Durante o dia' },
  position: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'habits', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'ref'] }] })

export const HabitLog = def('HabitLog', {
  date: { type: T.DATEONLY, allowNull: false },
  done: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'habit_logs', timestamps: false, indexes: [{ unique: true, fields: ['HabitId', 'date'] }] })

export const SleepLog = def('SleepLog', {
  date: { type: T.DATEONLY, allowNull: false },
  hours: { type: T.FLOAT, allowNull: false },
  quality: { type: T.INTEGER, allowNull: false },
}, { tableName: 'sleep_logs', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'date'] }] })

export const RecoveryDay = def('RecoveryDay', {
  date: { type: T.DATEONLY, allowNull: false },
}, { tableName: 'recovery_days', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'date'] }] })

/* ───────── Comunidade ───────── */
export const Post = def('Post', {
  kind: { type: T.ENUM('Conquista', 'Treino', 'Refeição', 'Dica'), allowNull: false },
  text: { type: T.STRING(280), allowNull: false },
  image: { type: T.STRING(400), allowNull: true },
}, { tableName: 'posts' })

export const PostLike = def('PostLike', {}, { tableName: 'post_likes', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'PostId'] }] })

export const Comment = def('Comment', {
  text: { type: T.STRING(280), allowNull: false },
}, { tableName: 'comments' })

export const Challenge = def('Challenge', {
  key: { type: T.STRING(20), allowNull: false, unique: true },
  title: { type: T.STRING(120), allowNull: false },
  description: { type: T.STRING(240), allowNull: false },
  days: { type: T.INTEGER, allowNull: false },
  image: { type: T.STRING(400), allowNull: false },
}, { tableName: 'challenges', timestamps: false })

export const ChallengeParticipation = def('ChallengeParticipation', {
  progress: { type: T.INTEGER, allowNull: false, defaultValue: 1 },
}, { tableName: 'challenge_participations', timestamps: false, indexes: [{ unique: true, fields: ['UserId', 'ChallengeId'] }] })

/* ───────── Outros ───────── */
export const Notification = def('Notification', {
  title: { type: T.STRING(120), allowNull: false },
  text: { type: T.STRING(240), allowNull: false },
  kind: { type: T.ENUM('treino', 'comunidade', 'conquista', 'lembrete'), allowNull: false },
  read: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'notifications', updatedAt: false })

export const Tip = def('Tip', { text: { type: T.STRING(240), allowNull: false } }, { tableName: 'tips', timestamps: false })

export const ContactMessage = def('ContactMessage', {
  name: { type: T.STRING(120), allowNull: false },
  email: { type: T.STRING(160), allowNull: false },
  message: { type: T.TEXT, allowNull: false },
  isRead: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'contact_messages', updatedAt: false })

/* ───────── Associações ───────── */
const owned = [Profile, WorkoutLog, ActivityDay, MealItem, DailyNutrition, WaterLog, WeightLog, Measure, Habit, SleepLog, RecoveryDay, Notification]
for (const M of owned) {
  User.hasMany(M, { foreignKey: { name: 'UserId', allowNull: false }, onDelete: 'CASCADE' })
  M.belongsTo(User, { foreignKey: 'UserId' })
}
User.hasOne(Profile, { foreignKey: 'UserId' })
User.hasOne(InitialAssessment, { foreignKey: { name: 'UserId', allowNull: false }, onDelete: 'CASCADE' })
InitialAssessment.belongsTo(User, { foreignKey: 'UserId' })

Plan.hasMany(Exercise, { foreignKey: { name: 'PlanId', allowNull: false }, onDelete: 'CASCADE' })
Exercise.belongsTo(Plan, { foreignKey: 'PlanId' })

Habit.hasMany(HabitLog, { foreignKey: { name: 'HabitId', allowNull: false }, onDelete: 'CASCADE' })
HabitLog.belongsTo(Habit, { foreignKey: 'HabitId' })

User.hasMany(Post, { foreignKey: { name: 'UserId', allowNull: false }, onDelete: 'CASCADE' })
Post.belongsTo(User, { foreignKey: 'UserId', as: 'author' })
Post.hasMany(PostLike, { foreignKey: { name: 'PostId', allowNull: false }, onDelete: 'CASCADE' })
PostLike.belongsTo(Post, { foreignKey: 'PostId' })
User.hasMany(PostLike, { foreignKey: { name: 'UserId', allowNull: false }, onDelete: 'CASCADE' })
Post.hasMany(Comment, { foreignKey: { name: 'PostId', allowNull: false }, onDelete: 'CASCADE', as: 'comments' })
Comment.belongsTo(Post, { foreignKey: 'PostId' })
Comment.belongsTo(User, { foreignKey: { name: 'UserId', allowNull: false }, as: 'author', onDelete: 'CASCADE' })

User.hasMany(ChallengeParticipation, { foreignKey: { name: 'UserId', allowNull: false }, onDelete: 'CASCADE' })
Challenge.hasMany(ChallengeParticipation, { foreignKey: { name: 'ChallengeId', allowNull: false }, onDelete: 'CASCADE' })
ChallengeParticipation.belongsTo(Challenge, { foreignKey: 'ChallengeId' })

export { sequelize }
