import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ExerciseAnimation from '../components/ExerciseAnimation';
import {
  Search,
  Dumbbell,
  Play,
  X,
  Wind,
  AlertTriangle,
  CheckCircle2,
  Hand,
  Clock,
  Layers,
} from 'lucide-react';

const EXERCISES = [
  // CHEST (10)
  { id: 1, name: 'Incline Dumbbell Press', muscle_group: 'Chest', target_muscle: 'Upper Chest (Clavicular Pec)', secondary_muscles: ['Front Delts', 'Triceps'], difficulty: 'Intermediate', equipment: 'Dumbbells & Incline Bench', sets: '4', reps: '8-12', rest: '90s', animation_type: 'incline_press', grip: 'Neutral-to-pronated grip, wrists stacked vertically over elbows, ~45° elbow tuck.', starting_position: 'Set bench to 30°. Retract shoulder blades, plant feet flat, dumbbells at upper chest level.', breathing: 'Inhale slowly on the 2-3s descent; exhale forcefully as you press up.', steps: ['Set bench to a 30° incline and kick dumbbells to shoulders', 'Pinch shoulder blades down and back into the bench', 'Press dumbbells up and slightly inward without clanking', 'Lower slowly until elbows are just below torso level'], common_mistakes: ['Setting bench too steep (45°+ shifts load to front delts)', 'Flaring elbows out at 90°', 'Bouncing weights at the bottom'] },
  { id: 2, name: 'Barbell Bench Press', muscle_group: 'Chest', target_muscle: 'Middle Chest (Sternal Pec)', secondary_muscles: ['Front Delts', 'Triceps'], difficulty: 'Intermediate', equipment: 'Barbell & Flat Bench', sets: '4', reps: '6-10', rest: '120s', animation_type: 'bench_press', grip: 'Slightly wider than shoulder width, thumbs wrapped securely around the bar.', starting_position: 'Lie flat with eyes under the bar, feet planted firmly, mild natural lower-back arch.', breathing: 'Take a deep breath and brace before lowering; exhale past the sticking point.', steps: ['Unrack with straight arms over mid-chest', 'Lower bar under control to lower-mid sternum', 'Pause briefly without bouncing off ribs', 'Press back up in a slight J-curve toward shoulders'], common_mistakes: ['Lifting glutes off the bench', 'Flaring elbows straight out', 'Incomplete range of motion'] },
  { id: 3, name: 'Incline Smith Machine Press', muscle_group: 'Chest', target_muscle: 'Upper Chest', secondary_muscles: ['Front Delts', 'Triceps'], difficulty: 'Beginner', equipment: 'Smith Machine & Incline Bench', sets: '3', reps: '8-12', rest: '90s', animation_type: 'incline_press', grip: 'Medium-wide overhand grip aligned above upper chest.', starting_position: 'Position incline bench (30°) so the bar descends cleanly to your collarbone.', breathing: 'Inhale on lowering, exhale as you drive the bar upward.', steps: ['Unlatch safeties with shoulder blades retracted', 'Lower bar slowly to upper sternum', 'Drive smoothly up stopping just short of elbow lockout'], common_mistakes: ['Bench misaligned so bar lands on neck or stomach', 'Excessive lower back hyperextension'] },
  { id: 4, name: 'Low-to-High Cable Fly', muscle_group: 'Chest', target_muscle: 'Upper & Inner Chest', secondary_muscles: ['Front Delts'], difficulty: 'Beginner', equipment: 'Dual Cable Machine', sets: '3', reps: '12-15', rest: '60s', animation_type: 'fly', grip: 'Palms facing forward/upward on D-handles with soft unlocked elbows.', starting_position: 'Set pulleys to lowest notch, step forward into a staggered stance for balance.', breathing: 'Exhale while sweeping arms up and together; inhale while opening chest.', steps: ['Keep a fixed 15° bend in your elbows', 'Sweep hands upward and inward until they meet at chin height', 'Squeeze upper pecs for 1 second', 'Control the eccentric stretch back down'], common_mistakes: ['Turning the fly into a shoulder press', 'Using body momentum to swing heavy stacks'] },
  { id: 5, name: 'Dumbbell Bench Press', muscle_group: 'Chest', target_muscle: 'Middle Chest', secondary_muscles: ['Triceps', 'Front Delts'], difficulty: 'Beginner', equipment: 'Dumbbells & Flat Bench', sets: '4', reps: '8-12', rest: '90s', animation_type: 'bench_press', grip: 'Pronated grip with dumbbells angled ~30° inward.', starting_position: 'Lie flat on bench with dumbbells held directly over chest.', breathing: 'Inhale during descent, exhale on press.', steps: ['Lower dumbbells until you feel a deep pec stretch', 'Keep forearms vertical at the bottom', 'Press symmetrically upward'], common_mistakes: ['Letting wrists bend backward', 'Dropping elbows too fast'] },
  { id: 6, name: 'Cable Crossovers (High-to-Low)', muscle_group: 'Chest', target_muscle: 'Lower & Outer Chest', secondary_muscles: ['Front Delts'], difficulty: 'Beginner', equipment: 'Dual Cable Machine', sets: '3', reps: '12-15', rest: '60s', animation_type: 'fly', grip: 'Overhand/neutral grip on top D-handles.', starting_position: 'Step forward, lean torso 15° forward with arms wide.', breathing: 'Exhale on the downward sweep, inhale on return.', steps: ['Bring handles down and across in front of your hips', 'Pause and flex lower chest', 'Open arms wide under tension'], common_mistakes: ['Bending elbows excessively like a press', 'Standing too upright'] },
  { id: 7, name: 'Chest Dips', muscle_group: 'Chest', target_muscle: 'Lower Chest', secondary_muscles: ['Triceps', 'Front Delts'], difficulty: 'Intermediate', equipment: 'Parallel Dip Bars', sets: '3', reps: '8-15', rest: '90s', animation_type: 'dip', grip: 'Firm neutral grip on wide dip handles, wrists straight.', starting_position: 'Support bodyweight with arms extended, lean torso forward ~25°, cross ankles.', breathing: 'Inhale as you descend, exhale as you press up.', steps: ['Lean chest forward and flare elbows slightly', 'Lower until upper arms are parallel to floor', 'Press up focusing on driving biceps toward chest'], common_mistakes: ['Dropping too deep and straining shoulders', 'Staying vertical (targets triceps more)'] },
  { id: 8, name: 'Pec Deck Machine Fly', muscle_group: 'Chest', target_muscle: 'Middle & Inner Chest', secondary_muscles: ['Front Delts'], difficulty: 'Beginner', equipment: 'Pec Deck Machine', sets: '3', reps: '12-15', rest: '60s', animation_type: 'fly', grip: 'Light grip on handles aligned with mid-chest height.', starting_position: 'Adjust seat so arms are parallel to floor, back flat against pad.', breathing: 'Exhale bringing handles together, inhale opening.', steps: ['Keep shoulders down away from ears', 'Sweep arms together smoothly', 'Hold 1s squeeze before controlled return'], common_mistakes: ['Rolling shoulders forward at peak contraction', 'Letting weight stack slam'] },
  { id: 9, name: 'Push-Ups', muscle_group: 'Chest', target_muscle: 'Chest & Core', secondary_muscles: ['Triceps', 'Front Delts', 'Abs'], difficulty: 'Beginner', equipment: 'Bodyweight', sets: '3', reps: '12-20', rest: '60s', animation_type: 'bench_press', grip: 'Hands slightly wider than shoulders, fingers spread.', starting_position: 'Rigid plank line from head to heels.', breathing: 'Inhale down, exhale up.', steps: ['Keep glutes and abs tight', 'Lower chest within an inch of the floor with elbows at 45°', 'Push the floor away to full extension'], common_mistakes: ['Hips sagging', 'Head dropping toward floor before chest'] },
  { id: 10, name: 'Decline Dumbbell Press', muscle_group: 'Chest', target_muscle: 'Lower Chest', secondary_muscles: ['Triceps'], difficulty: 'Intermediate', equipment: 'Decline Bench & Dumbbells', sets: '3', reps: '10-12', rest: '90s', animation_type: 'bench_press', grip: 'Pronated grip stacked over forearms.', starting_position: 'Hook legs under ankle pads, lie back with dumbbells at lower chest.', breathing: 'Inhale down, exhale up.', steps: ['Lower weights toward lower sternum', 'Press straight up perpendicular to floor'], common_mistakes: ['Using momentum when racking/unracking'] },

  // SHOULDERS (9)
  { id: 11, name: 'Dumbbell Lateral Raise', muscle_group: 'Shoulders', target_muscle: 'Lateral (Side) Deltoid', secondary_muscles: ['Traps'], difficulty: 'Beginner', equipment: 'Dumbbells', sets: '4', reps: '12-15', rest: '60s', animation_type: 'lateral_raise', grip: 'Relaxed grip, thumbs neutral or slightly lower than pinky only slightly; lead with elbows.', starting_position: 'Stand tall, dumbbells held just in front of hips with soft elbow bend.', breathing: 'Exhale while raising to shoulder height; inhale on 2-3s descent.', steps: ['Initiate by pushing dumbbells out toward walls, not straight up', 'Stop when upper arms reach parallel to floor', 'Control the descent slowly without resting at bottom'], common_mistakes: ['Shrugging traps up toward ears', 'Swinging torso to heave heavy weights'] },
  { id: 12, name: 'Cable Lateral Raise', muscle_group: 'Shoulders', target_muscle: 'Lateral (Side) Deltoid', secondary_muscles: ['Supraspinatus'], difficulty: 'Beginner', equipment: 'Single Cable Pulley', sets: '4', reps: '12-15', rest: '45s', animation_type: 'lateral_raise', grip: 'Single D-handle behind or across the body at wrist-height pulley.', starting_position: 'Stand sideways to pulley, anchor opposite hand on machine upright.', breathing: 'Exhale as arm sweeps out, inhale on return.', steps: ['Keep constant tension from bottom to top', 'Arc the arm in the scapular plane (~20° forward)', 'Pause at shoulder height'], common_mistakes: ['Pulling with torso lean', 'Raising above ear height'] },
  { id: 13, name: 'Machine Lateral Raise', muscle_group: 'Shoulders', target_muscle: 'Lateral Deltoid', secondary_muscles: ['Front Delts'], difficulty: 'Beginner', equipment: 'Lateral Raise Machine', sets: '4', reps: '15-20', rest: '45s', animation_type: 'lateral_raise', grip: 'Light hold on handles while driving through elbow pads.', starting_position: 'Adjust seat so shoulder joint aligns with machine pivot.', breathing: 'Exhale up, inhale down.', steps: ['Press elbows outward against pads', 'Hold top contraction briefly', 'Lower slowly keeping tension'], common_mistakes: ['Seat too high/low causing shoulder impingement'] },
  { id: 14, name: 'Overhead Barbell Press (OHP)', muscle_group: 'Shoulders', target_muscle: 'Front & Lateral Delts', secondary_muscles: ['Triceps', 'Core', 'Upper Chest'], difficulty: 'Intermediate', equipment: 'Barbell', sets: '4', reps: '6-10', rest: '120s', animation_type: 'overhead_press', grip: 'Just outside shoulder width, wrists neutral, bar resting on heel of palm.', starting_position: 'Stand tall, brace abs and glutes, bar resting near upper chest.', breathing: 'Inhale and brace at bottom; exhale once bar clears forehead.', steps: ['Tuck chin slightly and press bar vertically', 'Move head forward once bar passes forehead', 'Lock out directly over mid-foot'], common_mistakes: ['Excessive lower-back arching', 'Pressing bar forward instead of straight up'] },
  { id: 15, name: 'Seated Dumbbell Shoulder Press', muscle_group: 'Shoulders', target_muscle: 'Front & Side Delts', secondary_muscles: ['Triceps'], difficulty: 'Beginner', equipment: 'Dumbbells & Upright Bench', sets: '4', reps: '8-12', rest: '90s', animation_type: 'overhead_press', grip: 'Overhand grip, elbows slightly forward (~30° scapular plane).', starting_position: 'Sit upright on 80-85° bench, dumbbells at ear level.', breathing: 'Exhale pressing up, inhale lowering.', steps: ['Press weights overhead in a smooth arc', 'Lower under control down to ear/chin level'], common_mistakes: ['Flaring elbows straight out to sides', 'Hyperextending lumbar spine'] },
  { id: 16, name: 'Arnold Press', muscle_group: 'Shoulders', target_muscle: 'Front & Lateral Delts', secondary_muscles: ['Triceps'], difficulty: 'Intermediate', equipment: 'Dumbbells', sets: '3', reps: '10-12', rest: '90s', animation_type: 'overhead_press', grip: 'Start supinated (palms toward face), rotate to pronated overhead.', starting_position: 'Sit upright with dumbbells held in front of upper chest.', breathing: 'Exhale while rotating and pressing; inhale reversing.', steps: ['Open elbows outward while pressing up', 'Rotate palms forward at top', 'Reverse smoothly'], common_mistakes: ['Rushing rotation', 'Using weights too heavy to control'] },
  { id: 17, name: 'Reverse Pec Deck', muscle_group: 'Shoulders', target_muscle: 'Rear Deltoids', secondary_muscles: ['Rhomboids', 'Mid Traps'], difficulty: 'Beginner', equipment: 'Pec Deck Machine', sets: '4', reps: '15-20', rest: '45s', animation_type: 'rear_delt', grip: 'Neutral or pronated light grip on rear handles.', starting_position: 'Face machine pad with chest resting lightly, arms straight ahead.', breathing: 'Exhale sweeping arms back; inhale returning.', steps: ['Push handles out and back in a wide arc', 'Stop when arms align with torso (avoid squeezing shoulder blades together excessively)', 'Control the return'], common_mistakes: ['Pinching traps together so back steals tension from rear delts'] },
  { id: 18, name: 'Face Pulls', muscle_group: 'Shoulders', target_muscle: 'Rear Delts & External Rotators', secondary_muscles: ['Mid Traps', 'Rhomboids'], difficulty: 'Beginner', equipment: 'Cable Rope Attachment', sets: '4', reps: '15-20', rest: '60s', animation_type: 'rear_delt', grip: 'Thumbs pointing backward on rope ends.', starting_position: 'Set pulley to upper-chest/eye level, step back into athletic stance.', breathing: 'Exhale pulling toward face; inhale extending.', steps: ['Pull rope apart toward forehead/ears', 'Lead with thumbs and elbows high', 'Hold 1s external rotation at finish'], common_mistakes: ['Pulling toward chest instead of face', 'Leaning backward with heavy weight'] },
  { id: 19, name: 'Cable Rear Delt Fly', muscle_group: 'Shoulders', target_muscle: 'Rear Deltoids', secondary_muscles: ['Rhomboids'], difficulty: 'Intermediate', equipment: 'Dual Cable Machine', sets: '3', reps: '15-20', rest: '45s', animation_type: 'rear_delt', grip: 'Crossed cables (left hand grabs right pulley, right hand grabs left pulley) without handles or with cuffs.', starting_position: 'Stand centered between high pulleys.', breathing: 'Exhale sweeping out; inhale returning.', steps: ['Sweep arms back and slightly downward at 45°', 'Keep elbows soft and fixed'], common_mistakes: ['Bending elbows into a row'] },

  // BACK (10)
  { id: 20, name: 'Lat Pulldown', muscle_group: 'Back', target_muscle: 'Latissimus Dorsi (Width)', secondary_muscles: ['Biceps', 'Rear Delts', 'Rhomboids'], difficulty: 'Beginner', equipment: 'Lat Pulldown Cable Machine', sets: '4', reps: '10-12', rest: '90s', animation_type: 'pulldown', grip: 'Overhand grip ~1.5x shoulder width, thumbless or wrapped.', starting_position: 'Lock thighs under pad, slight 10-15° torso lean back.', breathing: 'Exhale pulling bar to upper chest; inhale stretching lats at top.', steps: ['Depress shoulder blades first', 'Drive elbows down toward hips until bar reaches collarbone', 'Stretch fully at the top without shrugging excessively'], common_mistakes: ['Swinging torso backward to yank weight', 'Pulling bar behind the neck'] },
  { id: 21, name: 'Barbell Rows', muscle_group: 'Back', target_muscle: 'Mid-Back, Lats & Rhomboids (Thickness)', secondary_muscles: ['Rear Delts', 'Biceps', 'Lower Back'], difficulty: 'Intermediate', equipment: 'Barbell', sets: '4', reps: '8-10', rest: '120s', animation_type: 'row', grip: 'Overhand shoulder-width grip.', starting_position: 'Hinge at hips to ~45° torso angle, knees slightly bent, flat spine.', breathing: 'Brace core, exhale rowing to navel/lower ribs, inhale lowering.', steps: ['Pull elbows back toward hips', 'Squeeze shoulder blades together at top', 'Lower bar slowly to full arm extension'], common_mistakes: ['Standing too upright', 'Rounding lower back', 'Jerking weight with hips'] },
  { id: 22, name: 'Seated Cable Row', muscle_group: 'Back', target_muscle: 'Mid-Back & Lats', secondary_muscles: ['Biceps', 'Rear Delts'], difficulty: 'Beginner', equipment: 'Seated Row Machine', sets: '4', reps: '10-12', rest: '90s', animation_type: 'row', grip: 'Neutral V-bar or medium wide bar.', starting_position: 'Feet on platform, knees softly bent, chest tall.', breathing: 'Exhale pulling to lower abdomen; inhale reaching forward smoothly.', steps: ['Keep torso upright without excessive rocking', 'Pull elbows behind torso and pause', 'Allow protraction/stretch at the front'], common_mistakes: ['Using lower back swing on every rep'] },
  { id: 23, name: 'Single-Arm Dumbbell Row', muscle_group: 'Back', target_muscle: 'Latissimus Dorsi (Unilateral)', secondary_muscles: ['Rhomboids', 'Biceps'], difficulty: 'Beginner', equipment: 'Dumbbell & Bench', sets: '3', reps: '10-12 each', rest: '60s', animation_type: 'row', grip: 'Neutral grip.', starting_position: 'Brace one hand and knee on bench, flat back.', breathing: 'Exhale pulling dumbbell toward hip; inhale lowering.', steps: ['Let shoulder stretch down at bottom', 'Arc dumbbell back toward hip pocket rather than straight up'], common_mistakes: ['Twisting torso violently', 'Pulling to chest instead of hip'] },
  { id: 24, name: 'Pull-Ups', muscle_group: 'Back', target_muscle: 'Lats & Teres Major', secondary_muscles: ['Biceps', 'Core'], difficulty: 'Intermediate', equipment: 'Pull-Up Bar', sets: '4', reps: '6-12', rest: '120s', animation_type: 'pulldown', grip: 'Overhand slightly wider than shoulders.', starting_position: 'Hang from bar with active shoulders (pulled away from ears).', breathing: 'Exhale pulling chin above bar; inhale lowering.', steps: ['Drive elbows down to sides', 'Touch upper chest toward bar', 'Lower to full dead hang'], common_mistakes: ['Kipping legs', 'Half reps not going all the way down'] },
  { id: 25, name: 'Deadlifts', muscle_group: 'Back', target_muscle: 'Posterior Chain, Erectors & Traps', secondary_muscles: ['Glutes', 'Hamstrings', 'Forearms'], difficulty: 'Advanced', equipment: 'Barbell', sets: '3', reps: '5-6', rest: '180s', animation_type: 'rdl', grip: 'Shoulder-width double overhand or mixed grip.', starting_position: 'Mid-foot under bar, shins touching bar, chest tall, lats locked.', breathing: 'Deep belly breath before lift; exhale at or after lockout.', steps: ['Push floor away with legs while keeping bar on shins', 'Drive hips forward once bar passes knees', 'Stand tall without leaning back'], common_mistakes: ['Rounding lumbar spine', 'Bar drifting away from shins'] },
  { id: 26, name: 'Barbell Shrugs', muscle_group: 'Back', target_muscle: 'Upper Trapezius', secondary_muscles: ['Forearms'], difficulty: 'Beginner', equipment: 'Barbell or Dumbbells', sets: '3', reps: '12-15', rest: '60s', animation_type: 'shrug', grip: 'Shoulder-width overhand grip.', starting_position: 'Stand tall holding barbell at arm’s length.', breathing: 'Exhale lifting shoulders up, inhale lowering.', steps: ['Elevate shoulders straight toward ears', 'Hold top contraction for 1-2 seconds', 'Lower completely for stretch'], common_mistakes: ['Rolling shoulders in circles'] },
  { id: 27, name: 'Close-Grip Lat Pulldown', muscle_group: 'Back', target_muscle: 'Lower Lats', secondary_muscles: ['Biceps'], difficulty: 'Beginner', equipment: 'Cable Machine & V-Bar', sets: '3', reps: '10-12', rest: '75s', animation_type: 'pulldown', grip: 'Neutral narrow V-bar handle.', starting_position: 'Sit upright under thigh pads.', breathing: 'Exhale pulling to sternum, inhale up.', steps: ['Keep elbows tight to torso', 'Pull handle to upper chest'], common_mistakes: ['Leaning back horizontally'] },
  { id: 28, name: 'Chest-Supported T-Bar Row', muscle_group: 'Back', target_muscle: 'Rhomboids & Mid Traps', secondary_muscles: ['Lats', 'Rear Delts'], difficulty: 'Beginner', equipment: 'T-Bar Machine', sets: '3', reps: '10-12', rest: '90s', animation_type: 'row', grip: 'Neutral or wide overhand handles.', starting_position: 'Chest planted firmly against pad.', breathing: 'Exhale pulling back, inhale stretching forward.', steps: ['Pull elbows back squeezing mid-back', 'Control eccentric stretch'], common_mistakes: ['Lifting chest off the pad'] },
  { id: 29, name: 'Back Hyperextensions', muscle_group: 'Back', target_muscle: 'Lower Back (Erector Spinae)', secondary_muscles: ['Glutes', 'Hamstrings'], difficulty: 'Beginner', equipment: '45° Hyperextension Bench', sets: '3', reps: '12-15', rest: '60s', animation_type: 'rdl', grip: 'Arms crossed over chest or holding plate.', starting_position: 'Pad positioned just below hip crease.', breathing: 'Inhale folding down, exhale extending to neutral.', steps: ['Hinge at hips smoothly', 'Raise torso to straight line with legs'], common_mistakes: ['Hyperextending spine backward at top'] },

  // ARMS - BICEPS & TRICEPS & FOREARMS (12)
  { id: 30, name: 'Barbell Bicep Curls', muscle_group: 'Arms', target_muscle: 'Biceps Brachii', secondary_muscles: ['Forearms'], difficulty: 'Beginner', equipment: 'Barbell / EZ-Bar', sets: '4', reps: '8-12', rest: '75s', animation_type: 'curl', grip: 'Supinated (palms up) shoulder-width grip.', starting_position: 'Stand tall, elbows pinned softly at your sides.', breathing: 'Exhale curling up, inhale lowering.', steps: ['Curl bar upward without swinging hips', 'Squeeze biceps at top', 'Lower for 2-3 seconds to full extension'], common_mistakes: ['Swinging elbows forward', 'Using lower back momentum'] },
  { id: 31, name: 'Incline Dumbbell Curl', muscle_group: 'Arms', target_muscle: 'Biceps Long Head (Stretch)', secondary_muscles: ['Forearms'], difficulty: 'Intermediate', equipment: 'Dumbbells & 45° Bench', sets: '3', reps: '10-12', rest: '60s', animation_type: 'curl', grip: 'Supinated palms facing forward throughout.', starting_position: 'Sit back on 45-60° incline bench with arms hanging vertically behind torso.', breathing: 'Exhale curling up, inhale stretching down.', steps: ['Keep elbows locked behind torso line', 'Curl dumbbells up without swinging elbows forward', 'Lower to full deep stretch'], common_mistakes: ['Driving elbows forward to chest'] },
  { id: 32, name: 'Preacher Curl', muscle_group: 'Arms', target_muscle: 'Biceps Short Head & Lower Bicep', secondary_muscles: ['Brachialis'], difficulty: 'Beginner', equipment: 'Preacher Bench & EZ-Bar', sets: '3', reps: '10-12', rest: '60s', animation_type: 'curl', grip: 'Semi-supinated grip on EZ-bar.', starting_position: 'Armpits snug over top of preacher pad, triceps flat on pad.', breathing: 'Exhale up, inhale down.', steps: ['Lower until arms are nearly straight (keep slight tension)', 'Curl smoothly without lifting elbows off pad'], common_mistakes: ['Snapping elbows into full hyperextension at bottom'] },
  { id: 33, name: 'Hammer Curls', muscle_group: 'Arms', target_muscle: 'Brachialis & Forearms (Arm Thickness)', secondary_muscles: ['Biceps'], difficulty: 'Beginner', equipment: 'Dumbbells', sets: '3', reps: '10-15', rest: '60s', animation_type: 'curl', grip: 'Neutral palms-facing-each-other grip.', starting_position: 'Stand tall with dumbbells at sides.', breathing: 'Exhale curling, inhale lowering.', steps: ['Keep elbows pinned to ribs', 'Curl thumbs toward front shoulders', 'Control the eccentric'], common_mistakes: ['Twisting wrists inward', 'Swinging body'] },
  { id: 34, name: 'Concentration Curl', muscle_group: 'Arms', target_muscle: 'Biceps Peak', secondary_muscles: ['Forearms'], difficulty: 'Beginner', equipment: 'Dumbbell', sets: '3', reps: '12 each', rest: '45s', animation_type: 'curl', grip: 'Supinated.', starting_position: 'Sit on bench, brace back of upper arm against inner thigh.', breathing: 'Exhale up, inhale down.', steps: ['Curl dumbbell toward shoulder keeping upper arm motionless', 'Squeeze 1 second at top'], common_mistakes: ['Shrugging shoulder'] },
  { id: 35, name: 'Overhead Cable Tricep Extension', muscle_group: 'Arms', target_muscle: 'Triceps Long Head', secondary_muscles: ['Lateral & Medial Tricep'], difficulty: 'Beginner', equipment: 'Cable Rope', sets: '4', reps: '10-15', rest: '60s', animation_type: 'overhead_extension', grip: 'Neutral grip on rope ends.', starting_position: 'Face away from pulley in staggered stance, elbows pointed overhead.', breathing: 'Exhale extending elbows, inhale stretching behind head.', steps: ['Keep upper arms fixed near ears', 'Extend elbows fully overhead', 'Allow deep tricep stretch behind neck'], common_mistakes: ['Flaring elbows wide', 'Dropping upper arms forward'] },
  { id: 36, name: 'Tricep Rope Pushdown', muscle_group: 'Arms', target_muscle: 'Triceps Lateral & Medial Head', secondary_muscles: ['Long Head'], difficulty: 'Beginner', equipment: 'High Cable & Rope', sets: '4', reps: '12-15', rest: '60s', animation_type: 'tricep_pushdown', grip: 'Neutral grip on rope.', starting_position: 'Elbows tucked at sides, slight forward lean.', breathing: 'Exhale pressing down, inhale returning.', steps: ['Extend forearms downward until straight', 'Split rope slightly at bottom for peak contraction', 'Raise hands to chest height without moving elbows'], common_mistakes: ['Moving elbows forward and backward', 'Leaning body weight on rope'] },
  { id: 37, name: 'Skull Crushers (EZ-Bar)', muscle_group: 'Arms', target_muscle: 'Triceps Long & Lateral Head', secondary_muscles: ['Forearms'], difficulty: 'Intermediate', equipment: 'EZ-Bar & Flat Bench', sets: '3', reps: '10-12', rest: '75s', animation_type: 'overhead_extension', grip: 'Inside angled grip on EZ-bar.', starting_position: 'Lie flat, press bar overhead and angle arms slightly back (~15°).', breathing: 'Inhale lowering behind forehead, exhale extending.', steps: ['Keep upper arms stationary', 'Lower bar toward hairline/behind head', 'Extend smoothly back up'], common_mistakes: ['Flaring elbows out', 'Moving shoulders on each rep'] },
  { id: 38, name: 'Close-Grip Bench Press', muscle_group: 'Arms', target_muscle: 'Triceps (All 3 Heads)', secondary_muscles: ['Inner Chest', 'Front Delts'], difficulty: 'Intermediate', equipment: 'Barbell & Flat Bench', sets: '3', reps: '8-10', rest: '90s', animation_type: 'bench_press', grip: 'Shoulder-width grip (not ultra-narrow to protect wrists).', starting_position: 'Lie flat, elbows tucked closer to sides.', breathing: 'Inhale down, exhale up.', steps: ['Lower bar to lower sternum with elbows tight', 'Drive up locking out triceps'], common_mistakes: ['Hands touching each other causing wrist pain'] },
  { id: 39, name: 'Bench / Parallel Tricep Dips', muscle_group: 'Arms', target_muscle: 'Triceps', secondary_muscles: ['Front Delts', 'Chest'], difficulty: 'Beginner', equipment: 'Dip Bars or Bench', sets: '3', reps: '10-15', rest: '60s', animation_type: 'dip', grip: 'Neutral palms inward.', starting_position: 'Keep torso upright to bias triceps.', breathing: 'Inhale down, exhale up.', steps: ['Keep elbows tucked straight back', 'Lower to 90° elbow bend', 'Press to lockout'], common_mistakes: ['Flaring elbows outward'] },
  { id: 40, name: "Farmer's Walks", muscle_group: 'Arms', target_muscle: 'Forearms & Grip Strength', secondary_muscles: ['Traps', 'Core'], difficulty: 'Beginner', equipment: 'Heavy Dumbbells', sets: '3', reps: '40s walk', rest: '60s', animation_type: 'shrug', grip: 'Crush grip centered on handles.', starting_position: 'Stand tall, shoulders back, abs braced.', breathing: 'Steady rhythmic breathing.', steps: ['Walk briskly with short controlled steps', 'Keep weights from banging thighs'], common_mistakes: ['Hunching shoulders forward'] },
  { id: 41, name: 'Wrist Curls', muscle_group: 'Arms', target_muscle: 'Forearm Flexors', secondary_muscles: [], difficulty: 'Beginner', equipment: 'Barbell or Dumbbells', sets: '3', reps: '15-20', rest: '45s', animation_type: 'curl', grip: 'Palms up, forearms resting on bench.', starting_position: 'Kneel or sit with wrists hanging over bench edge.', breathing: 'Exhale curling wrists up, inhale lowering.', steps: ['Curl hands upward smoothly', 'Lower slowly opening fingers slightly'], common_mistakes: ['Lifting forearms off bench'] },

  // LEGS (10)
  { id: 42, name: 'Barbell Back Squats', muscle_group: 'Legs', target_muscle: 'Quadriceps & Glutes', secondary_muscles: ['Core', 'Lower Back', 'Adductors'], difficulty: 'Intermediate', equipment: 'Barbell & Squat Rack', sets: '4', reps: '6-10', rest: '150s', animation_type: 'squat', grip: 'Narrow comfortable grip pulling bar tight into upper back.', starting_position: 'Bar on upper traps, feet shoulder-width, toes angled 15-30° out.', breathing: 'Deep brace before descent; exhale near top.', steps: ['Break at hips and knees simultaneously', 'Descend until hip crease reaches knee height', 'Drive up through mid-foot keeping chest proud'], common_mistakes: ['Knees caving inward', 'Heels lifting off floor', 'Half-depth reps'] },
  { id: 43, name: 'Romanian Deadlifts (RDL)', muscle_group: 'Legs', target_muscle: 'Hamstrings & Glutes', secondary_muscles: ['Lower Back', 'Forearms'], difficulty: 'Intermediate', equipment: 'Barbell or Dumbbells', sets: '4', reps: '8-12', rest: '120s', animation_type: 'rdl', grip: 'Shoulder-width overhand grip.', starting_position: 'Stand tall holding bar at thighs, soft knee bend (15°).', breathing: 'Inhale hinging back, exhale driving hips forward.', steps: ['Push hips straight backward keeping bar touching thighs/shins', 'Stop when hips stop moving back (mid-shin level)', 'Drive hips forward squeezing glutes'], common_mistakes: ['Rounding lower back', 'Squatting down instead of hinging'] },
  { id: 44, name: 'Leg Press', muscle_group: 'Legs', target_muscle: 'Quadriceps', secondary_muscles: ['Glutes'], difficulty: 'Beginner', equipment: '45° Leg Press Machine', sets: '4', reps: '10-15', rest: '90s', animation_type: 'squat', grip: 'Hold side handles firmly to lock pelvis down.', starting_position: 'Feet shoulder-width in middle-lower sled.', breathing: 'Inhale lowering sled, exhale pressing.', steps: ['Lower until knees reach ~90-100° without tailbone curling', 'Press through full foot stopping just before knee lockout'], common_mistakes: ['Locking knees aggressively', 'Lower back lifting off pad'] },
  { id: 45, name: 'Leg Extensions', muscle_group: 'Legs', target_muscle: 'Quadriceps (Rectus Femoris)', secondary_muscles: [], difficulty: 'Beginner', equipment: 'Leg Extension Machine', sets: '3', reps: '12-15', rest: '60s', animation_type: 'leg_extension', grip: 'Hold side handles tightly.', starting_position: 'Align knee joint with machine pivot, ankle pad above shoelaces.', breathing: 'Exhale extending, inhale lowering.', steps: ['Extend legs smoothly to full quad squeeze', 'Pause 1 second at top', 'Lower under control for 2-3s'], common_mistakes: ['Swinging weights using hips'] },
  { id: 46, name: 'Lying Leg Curls', muscle_group: 'Legs', target_muscle: 'Hamstrings', secondary_muscles: ['Calves'], difficulty: 'Beginner', equipment: 'Lying Leg Curl Machine', sets: '4', reps: '10-15', rest: '60s', animation_type: 'leg_curl', grip: 'Hold front handles.', starting_position: 'Knees just off pad edge, roller above heels.', breathing: 'Exhale curling heels toward glutes, inhale extending.', steps: ['Keep hips pressed flat into bench', 'Curl smoothly and pause at peak contraction', 'Lower slowly'], common_mistakes: ['Lifting hips off bench during curl'] },
  { id: 47, name: 'Front Squats', muscle_group: 'Legs', target_muscle: 'Quadriceps & Upper Back', secondary_muscles: ['Core', 'Glutes'], difficulty: 'Advanced', equipment: 'Barbell & Rack', sets: '4', reps: '8-10', rest: '120s', animation_type: 'squat', grip: 'Clean grip or cross-arm grip with elbows high.', starting_position: 'Bar resting across front deltoids, upright torso.', breathing: 'Deep brace before descent, exhale driving up.', steps: ['Keep elbows pointing high', 'Sit straight down between heels', 'Drive upward keeping chest tall'], common_mistakes: ['Dropping elbows causing bar to roll forward'] },
  { id: 48, name: 'Walking Lunges', muscle_group: 'Legs', target_muscle: 'Quads & Glutes', secondary_muscles: ['Hamstrings', 'Calves'], difficulty: 'Beginner', equipment: 'Dumbbells or Bodyweight', sets: '3', reps: '12 each leg', rest: '90s', animation_type: 'lunge', grip: 'Dumbbells held at sides.', starting_position: 'Stand tall with feet hip-width apart.', breathing: 'Inhale stepping down, exhale driving up.', steps: ['Step forward and lower back knee gently toward floor', 'Push through front mid-foot into next stride'], common_mistakes: ['Front knee collapsing inward', 'Steps too narrow causing wobble'] },
  { id: 49, name: 'Hip Thrusts', muscle_group: 'Legs', target_muscle: 'Glutes', secondary_muscles: ['Hamstrings'], difficulty: 'Intermediate', equipment: 'Barbell & Bench', sets: '3', reps: '10-12', rest: '90s', animation_type: 'squat', grip: 'Hands stabilizing padded barbell on hip crease.', starting_position: 'Shoulder blades on bench edge, shins vertical at top.', breathing: 'Exhale thrusting up, inhale lowering.', steps: ['Tuck chin slightly looking forward', 'Drive hips up to full lockout and squeeze glutes 1s'], common_mistakes: ['Over-arching lower back at top'] },
  { id: 50, name: 'Standing Calf Raises', muscle_group: 'Legs', target_muscle: 'Calves (Gastrocnemius)', secondary_muscles: ['Soleus'], difficulty: 'Beginner', equipment: 'Calf Machine or Step', sets: '5', reps: '15-20', rest: '45s', animation_type: 'calf_raise', grip: 'Pads on shoulders or hand on support.', starting_position: 'Balls of feet on edge, heels dropped for full stretch.', breathing: 'Exhale pressing onto toes, inhale lowering.', steps: ['Pause 1s in deep bottom stretch (no bouncing!)', 'Rise high onto big toe ball', 'Hold top contraction 1s'], common_mistakes: ['Bouncing rapidly using Achilles tendon elasticity'] },
  { id: 51, name: 'Seated Calf Raises', muscle_group: 'Legs', target_muscle: 'Calves (Soleus)', secondary_muscles: [], difficulty: 'Beginner', equipment: 'Seated Calf Machine', sets: '4', reps: '15-25', rest: '45s', animation_type: 'calf_raise', grip: 'Hands on handles.', starting_position: 'Knees bent 90° under pad, balls of feet on block.', breathing: 'Exhale up, inhale down.', steps: ['Drop heels fully for 1s pause', 'Press smoothly upward'], common_mistakes: ['Short partial bounces'] },

  // CORE (4)
  { id: 52, name: 'Hanging Leg Raises', muscle_group: 'Core', target_muscle: 'Lower & Upper Abs', secondary_muscles: ['Hip Flexors', 'Forearms'], difficulty: 'Intermediate', equipment: 'Pull-Up Bar', sets: '3', reps: '12-18', rest: '60s', animation_type: 'crunch', grip: 'Overhand grip on bar.', starting_position: 'Dead hang with minimal swing.', breathing: 'Exhale curling pelvis upward, inhale lowering.', steps: ['Curl tailbone forward and up—don’t just lift straight legs with hips', 'Lower under full control without swinging'], common_mistakes: ['Swinging legs with momentum'] },
  { id: 53, name: 'Cable Rope Crunches', muscle_group: 'Core', target_muscle: 'Rectus Abdominis', secondary_muscles: ['Obliques'], difficulty: 'Beginner', equipment: 'High Cable & Rope', sets: '3', reps: '15-20', rest: '60s', animation_type: 'crunch', grip: 'Hold rope ends right next to temples/ears.', starting_position: 'Kneel below pulley with hips stationary.', breathing: 'Exhale flexing spine down, inhale extending.', steps: ['Round ribs down toward pelvis like curling a rug', 'Keep hips locked over knees'], common_mistakes: ['Sitting hips back onto heels (uses hip flexors)'] },
  { id: 54, name: 'Plank', muscle_group: 'Core', target_muscle: 'Deep Core & Transverse Abdominis', secondary_muscles: ['Shoulders', 'Glutes'], difficulty: 'Beginner', equipment: 'Bodyweight', sets: '3', reps: '45-60s', rest: '45s', animation_type: 'crunch', grip: 'Forearms parallel on floor.', starting_position: 'Elbows under shoulders, straight body line.', breathing: 'Controlled steady breaths while bracing.', steps: ['Squeeze glutes and pull belly button gently inward', 'Hold flat alignment'], common_mistakes: ['Hips sagging or piking high'] },
  { id: 55, name: 'Ab Wheel Rollouts', muscle_group: 'Core', target_muscle: 'Entire Anterior Core', secondary_muscles: ['Lats', 'Shoulders'], difficulty: 'Advanced', equipment: 'Ab Wheel', sets: '3', reps: '10-15', rest: '60s', animation_type: 'crunch', grip: 'Firm grip on handles.', starting_position: 'Kneeling with posterior pelvic tilt.', breathing: 'Inhale rolling out, exhale pulling back.', steps: ['Roll forward keeping abs tight and back flat', 'Pull back using abs without arching lower back'], common_mistakes: ['Lower back collapsing downward'] },
];

const MUSCLE_FILTERS = ['All', 'Chest', 'Shoulders', 'Back', 'Arms', 'Legs', 'Core'];

const ExerciseLibrary = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [search, setSearch] = useState(initialQuery);
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [selectedExercise, setSelectedExercise] = useState(EXERCISES[0]);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      setSearch(initialQuery);
      const match = EXERCISES.find((e) =>
        e.name.toLowerCase().includes(initialQuery.toLowerCase())
      );
      if (match) {
        setSelectedExercise(match);
        setModalOpen(true);
      }
    }
  }, [initialQuery]);

  const filtered = useMemo(() => {
    return EXERCISES.filter((ex) => {
      const matchesGroup = selectedGroup === 'All' || ex.muscle_group === selectedGroup;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.target_muscle.toLowerCase().includes(q) ||
        ex.muscle_group.toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [search, selectedGroup]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">
            <Dumbbell className="w-4 h-4" />
            Interactive 3D Anatomy Library
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">3D Exercise Library</h1>
          <p className="text-sm text-gray-400 mt-1">
            {EXERCISES.length} exercises with interactive 3D human biomechanics, grip cues,
            breathing, and common mistakes.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise or muscle..."
            className="w-full bg-[#262626] border border-[#404040] text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {MUSCLE_FILTERS.map((group) => (
          <button
            key={group}
            onClick={() => setSelectedGroup(group)}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex-shrink-0 transition-all ${
              selectedGroup === group
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                : 'bg-[#171717] border border-[#262626] text-gray-400 hover:text-white'
            }`}
          >
            {group}
          </button>
        ))}
      </div>

      {/* Main Split View: Featured 3D Viewer + Exercise Grid */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left: Grid */}
        <div className="xl:col-span-7 grid sm:grid-cols-2 gap-4">
          {filtered.map((ex) => {
            const active = selectedExercise?.id === ex.id;
            return (
              <div
                key={ex.id}
                onClick={() => {
                  setSelectedExercise(ex);
                  if (window.innerWidth < 1280) setModalOpen(true);
                }}
                className={`cursor-pointer bg-[#171717] border rounded-xl p-4 transition-all ${
                  active
                    ? 'border-red-500 shadow-lg shadow-red-600/10'
                    : 'border-[#262626] hover:border-red-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-red-600/15 text-red-400">
                    {ex.muscle_group}
                  </span>
                  <span className="text-[11px] text-gray-400 bg-[#262626] px-2 py-0.5 rounded">
                    {ex.difficulty}
                  </span>
                </div>
                <h3 className="font-bold text-white text-base mb-1">{ex.name}</h3>
                <p className="text-xs text-gray-400 mb-3">{ex.target_muscle}</p>
                <div className="flex items-center justify-between pt-3 border-t border-[#262626] text-xs">
                  <span className="text-gray-500 truncate max-w-[140px]">{ex.equipment}</span>
                  <span className="inline-flex items-center gap-1 text-red-400 font-semibold">
                    <Play className="w-3.5 h-3.5" />
                    3D View
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-full bg-[#171717] border border-[#262626] rounded-xl p-8 text-center text-gray-400">
              No exercises found matching &quot;{search}&quot;.
            </div>
          )}
        </div>

        {/* Right: Sticky Desktop 3D Detail Panel */}
        {selectedExercise && (
          <div className="hidden xl:block xl:col-span-5 sticky top-6 bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-5">
            <ExerciseDetailContent exercise={selectedExercise} />
          </div>
        )}
      </div>

      {/* Mobile/Tablet Detail Modal */}
      {modalOpen && selectedExercise && (
        <div className="xl:hidden fixed inset-0 z-50 bg-black/85 backdrop-blur-sm overflow-y-auto p-4">
          <div className="max-w-2xl mx-auto bg-[#171717] border border-[#262626] rounded-2xl p-5 sm:p-6 my-6 relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-[#262626] hover:bg-red-600 text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
            <ExerciseDetailContent exercise={selectedExercise} />
          </div>
        </div>
      )}
    </div>
  );
};

const ExerciseDetailContent = ({ exercise }) => (
  <div className="space-y-5">
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-1.5">
        <span className="px-2.5 py-0.5 text-xs font-semibold bg-red-600/20 text-red-400 rounded-full">
          {exercise.muscle_group}
        </span>
        <span className="px-2.5 py-0.5 text-xs bg-[#262626] text-gray-300 rounded-full">
          {exercise.difficulty}
        </span>
        <span className="px-2.5 py-0.5 text-xs bg-[#262626] text-gray-300 rounded-full">
          {exercise.equipment}
        </span>
      </div>
      <h2 className="text-xl font-bold text-white">{exercise.name}</h2>
      <p className="text-xs text-red-400 font-medium mt-0.5">
        Primary: {exercise.target_muscle}
        {exercise.secondary_muscles?.length > 0 &&
          ` • Secondary: ${exercise.secondary_muscles.join(', ')}`}
      </p>
    </div>

    <ExerciseAnimation exercise={exercise} />

    {/* Prescription */}
    <div className="grid grid-cols-3 gap-2.5 text-center">
      <div className="bg-[#0A0A0A] border border-[#262626] rounded-lg p-2.5">
        <Layers className="w-4 h-4 text-red-500 mx-auto mb-1" />
        <p className="text-[11px] text-gray-400">Sets</p>
        <p className="text-sm font-bold text-white">{exercise.sets}</p>
      </div>
      <div className="bg-[#0A0A0A] border border-[#262626] rounded-lg p-2.5">
        <Dumbbell className="w-4 h-4 text-red-500 mx-auto mb-1" />
        <p className="text-[11px] text-gray-400">Reps</p>
        <p className="text-sm font-bold text-white">{exercise.reps}</p>
      </div>
      <div className="bg-[#0A0A0A] border border-[#262626] rounded-lg p-2.5">
        <Clock className="w-4 h-4 text-red-500 mx-auto mb-1" />
        <p className="text-[11px] text-gray-400">Rest</p>
        <p className="text-sm font-bold text-white">{exercise.rest}</p>
      </div>
    </div>

    {/* Starting Position & Grip */}
    <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 space-y-2 text-xs">
      <p className="text-gray-300">
        <span className="text-white font-semibold">Starting Position: </span>
        {exercise.starting_position}
      </p>
      <p className="text-gray-300 flex items-start gap-1.5">
        <Hand className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
        <span>
          <span className="text-white font-semibold">Proper Grip: </span>
          {exercise.grip}
        </span>
      </p>
      <p className="text-gray-300 flex items-start gap-1.5">
        <Wind className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
        <span>
          <span className="text-white font-semibold">Breathing: </span>
          {exercise.breathing}
        </span>
      </p>
    </div>

    {/* Step by Step */}
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
        Movement Execution
      </h4>
      <div className="space-y-2">
        {exercise.steps.map((s, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg p-2.5 text-xs text-gray-300"
          >
            <CheckCircle2 className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{s}</span>
          </div>
        ))}
      </div>
    </div>

    {/* Common Mistakes */}
    <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
      <h4 className="text-xs font-semibold text-red-400 flex items-center gap-1.5 mb-2">
        <AlertTriangle className="w-4 h-4" />
        Common Mistakes to Avoid
      </h4>
      <ul className="list-disc list-inside space-y-1 text-xs text-gray-300">
        {exercise.common_mistakes.map((m, idx) => (
          <li key={idx}>{m}</li>
        ))}
      </ul>
    </div>
  </div>
);

export default ExerciseLibrary;
