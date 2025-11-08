/* Re-export уже описанных типов, чтобы не дублировать код.
   Здесь лишь объединяем в один barrel для admin-страницы. */

   export type {
    SessionWithTeamsAndMembersResponse,
    RoundResponse,
    OfferCreatedResponse,
    DecisionMadeResponse,
    TeamResponse,
    UserResponse,
  } from '@/api/sessionAdminApi'; // и gameDtos где лежат Offer/Decision если нужно
  