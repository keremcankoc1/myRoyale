package client

import (
	"encoding/json"
	"io"
	"myRoyale/apperrors"
	"net/http"
	"os"
	"time"
)

var httpClient = &http.Client{Timeout: time.Second * 10}

func Fetch(url string) ([]byte, error) {
	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return []byte{}, err
	}

	apiToken := os.Getenv("CR_API_TOKEN")
	req.Header.Set("Authorization", "Bearer "+apiToken)

	resp, err := httpClient.Do(req)
	if err != nil {
		return []byte{}, err
	}

	defer resp.Body.Close()

	bodyBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return []byte{}, err
	}

	if resp.StatusCode == http.StatusOK {
		return bodyBytes, nil
	}

	var statErr apperrors.StatCode

	json.Unmarshal(bodyBytes, &statErr)
	statErr.Code = resp.StatusCode
	statErr.Message = http.StatusText(resp.StatusCode)

	return []byte{}, &statErr
}
