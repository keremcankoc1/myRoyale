package database

import (
	"database/sql"
	"myRoyale/models"
)

func CardConfiguration(db *sql.DB, query string, tag string) ([]models.Card, error) {
	rows, err := db.Query(query, tag)
	if err != nil {
		return []models.Card{}, err
	}
	defer rows.Close()
	var cards []models.Card

	for rows.Next() {
		var card models.Card
		err = rows.Scan(
			&card.Name, &card.Level, &card.ElixirCost, &card.Rarity,
			&card.EvolutionLevel, &card.MaxEvolutionLevel, &card.IsInDeck,
			&card.CardType, &card.Role, &card.IsFlying, &card.TargetsAir,
			&card.TargetsOnlyBuilds, &card.IsSplash, &card.IsSplit,
		)
		if err != nil {
			return []models.Card{}, err
		}
		if icons, ok := models.GetCardIcon(card.Name); ok {
			card.IconUrls = icons
		}
		if id, ok := models.GetCardID(card.Name); ok {
			card.Id = id
		}
		cards = append(cards, card)
	}
	return cards, nil
}

func SaveCards(db *sql.DB, cards []models.Card, tag string, currentDeck models.Deck) error {
	// Shopping card open -> tx
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	queryDelete := `DELETE FROM player_cards WHERE player_tag = @p1`
	_, err = tx.Exec(queryDelete, tag)
	if err != nil {
		return err
	}

	queryInsert := `INSERT INTO player_cards
						(player_tag, card_name, real_level, max_level, elixir_cost, rarity, evolution_level, max_evolution_level, is_in_deck, deck_slot)
					VALUES (@p1, @p2, @p3, @p4, @p5, @p6, @p7, @p8, @p9, @p10)`
	stmt, err := tx.Prepare(queryInsert)
	if err != nil {
		return err
	}
	defer stmt.Close()

	for _, card := range cards {
		_, err := stmt.Exec(tag, card.Name, card.ActualLevel(), card.MaxLevel, card.ElixirCost, card.Rarity, card.EvolutionLevel, card.MaxEvolutionLevel, currentDeck.HasCard(card.Name), currentDeck.GetCardSlot(card.Name))
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func GetCardsFromDB(db *sql.DB, tag string) ([]models.Card, error) {
	query := `SELECT pc.card_name, pc.real_level, pc.elixir_cost, pc.rarity, pc.evolution_level, pc.max_evolution_level, pc.is_in_deck,
				cc.card_type, cc.role, cc.is_flying, cc.targets_air, cc.targets_only_builds, cc.is_splash, cc.is_split
			  FROM player_cards pc
			  INNER JOIN card_catalog cc ON pc.card_name = cc.name
			  WHERE pc.player_tag = @p1
			 `

	return CardConfiguration(db, query, tag)
}

func GetDeckFromDB(db *sql.DB, tag string) (models.Deck, error) {
	query := `SELECT pc.card_name, pc.real_level, pc.elixir_cost, pc.rarity, pc.evolution_level, pc.max_evolution_level, pc.is_in_deck,
				cc.card_type, cc.role, cc.is_flying, cc.targets_air, cc.targets_only_builds, cc.is_splash, cc.is_split
			  FROM player_cards pc
			  INNER JOIN card_catalog cc ON pc.card_name = cc.name
			  WHERE pc.player_tag = @p1 AND is_in_deck = 1
			  ORDER BY pc.deck_slot ASC
			 `
	cards, err := CardConfiguration(db, query, tag)
	if err != nil {
		return models.Deck{}, err
	}
	deck := models.Deck{Cards: cards}
	deck.AvgElixir = deck.CalculateAvgElixir()
	deck.AvgLevel = deck.CalculateAvgLevel()
	return deck, nil
}
