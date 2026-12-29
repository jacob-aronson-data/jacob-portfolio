import requests
import pandas as pd

API_KEY = "mVM6Jc3/iI/sOGcNhDeNx7Pl3kWGKr/jUAKDfEKlTM1L+3otpBbkSS1WTKPVpsNS"
headers = {"Authorization": f"Bearer {API_KEY}"}

# Build URL from parts so nothing gets auto-formatted
scheme = "https"
host = ".".join(["api", "collegefootballdata", "com"])
base_url = f"{scheme}://{host}/player/portal"

all_years = []

for year in range(2021, 2027):
    response = requests.get(base_url, headers=headers, params={"year": year})
    
    if response.status_code == 200:
        df = pd.DataFrame(response.json())
        df["era"] = "One-Time Rule (2021-2023)" if year <= 2023 else "Unlimited Era (2024+)"
        all_years.append(df)
    else:
        print(f"Failed for {year}: Status {response.status_code} - {response.text}")

master_df = pd.concat(all_years, ignore_index=True)

# Flag repeat transfers across the 2021-2026 dataset
master_df["transfer_count"] = master_df.groupby(["firstName", "lastName"])["season"].transform("count")

master_df.to_csv("cfb_transfers_2021_2026.csv", index=False)
print(f"Saved {len(master_df)} total transfers!")
