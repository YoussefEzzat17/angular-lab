-- Whether the learner has finished the guided tour and the where-to-start questions, so a signed-in learner is not
-- offered them again on another device. Once true they stay true: a merge can only turn them on.
ALTER TABLE users
    ADD COLUMN tour_done      BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN placement_done BOOLEAN NOT NULL DEFAULT false;
