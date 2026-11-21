package database

import (
	"database/sql"
	"os"
	"time"

	_ "github.com/microsoft/go-mssqldb"
)

func ConnectDb() (*sql.DB, error) {
	dsn := os.Getenv("DB_DSN")
	db, err := sql.Open("sqlserver", dsn)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(25)                 // Max 25 db connection
	db.SetMaxIdleConns(10)                 // Keep 10 connections open
	db.SetConnMaxLifetime(5 * time.Minute) // Refresh the connection every 5 minutes

	err = db.Ping()
	if err != nil {
		return nil, err
	}

	return db, nil
}
