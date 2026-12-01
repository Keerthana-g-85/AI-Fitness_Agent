import { Field, InputType } from "type-graphql";

@InputType()
export class FoodRecommendationRequestInput {
  @Field(() => String)
  request!: string;

  @Field(() => String, { nullable: true })
  feedback?: string | null;

  @Field(() => String, { nullable: true })
  previousRecommendation?: string | null;
}

@InputType()
export class WorkoutRecommendationRequestInput {
  @Field(() => String)
  request!: string;

  @Field(() => String, { nullable: true })
  feedback?: string | null;

  @Field(() => String, { nullable: true })
  previousRecommendation?: string | null;
}
