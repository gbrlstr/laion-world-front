function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function getCityKey(city, country) {
  const cityName = normalize(city.name)
  const state = normalize(city.state || city.uf || city.state_code || '')
  const countryCode = normalize(country?.code_a2 || country?.code || city.country_code || 'BR')

  return [cityName, state, countryCode].filter(Boolean).join('|')
}

function isLocked(unlocked_at) {
  return unlocked_at !== null
}

export function mergeWorldTours(world, tours) {
  const stopMap = new Map()

  for (const tour of tours) {
    for (const stop of tour.stops) {
      const city = stop.city

      const keys = [
        city.id,
        getCityKey(city, {
          code_a2: city.country_code || 'BR',
        }),
        normalize(city.name),
      ].filter(Boolean)

      for (const key of keys) {
        if (!stopMap.has(key)) {
          stopMap.set(key, {
            latitude: city.latitude,
            longitude: city.longitude,
            speed: !!stop.speed,
            clips: stop.clips ?? [],
            stadium: stop.stadium ?? null,
            competition: stop.competition ?? null,
            round: stop.round ?? null,
            match: stop.match ?? null,
            opponent: stop.opponent ?? null,
            result: stop.result ?? null,
            score: stop.score ?? null,
            home_away: stop.home_away ?? null,
            arrives_at: stop.arrives_at ?? null,
          })
        }
      }
    }
  }

  return world
    .map((continent) => ({
      ...continent,
      countries: continent.countries
        .map((country) => ({
          ...country,
          cities: country.cities
            .map((city) => {
              const keys = [city.id, getCityKey(city, country), normalize(city.name)].filter(
                Boolean,
              )

              let stop = null

              for (const key of keys) {
                if (stopMap.has(key)) {
                  stop = stopMap.get(key)
                  break
                }
              }

              if (!stop) return null

              return {
                ...city,
                ...stop,
              }
            })
            .filter(Boolean),
        }))
        .filter((country) => country.cities.length > 0),
    }))
    .filter((continent) => continent.countries.length > 0)
}

export function transformContinents(continents) {
  const pinnedCities = continents.flatMap((cont) =>
    cont.countries.flatMap((country) =>
      country.cities.map((city) => ({
        id: city.id,
        name: city.name,
        countryName: country.name,
        countryCode: country.code,
        state: city.state ?? null,
        ibge_code: city.ibge_code ?? null,

        lat: parseFloat(city.latitude),
        lng: parseFloat(city.longitude),

        continent: cont.code,

        locked: isLocked(city.unlocked_at),
        unlockDate: city.unlocked_at,

        description: city.description ?? null,
        speed: !!city.speed,
        clips: city.clips ?? [],
        activities: city.activities ?? [],

        flight_url: city.flight_url ?? null,
        guide_url: city.guide_url ?? null,
        guide_image: city.guide_image ?? null,

        visited: country.visited ?? 0,

        stadium: city.stadium ?? null,
        competition: city.competition ?? null,
        round: city.round ?? null,
        match: city.match ?? null,
        opponent: city.opponent ?? null,
        result: city.result ?? null,
        score: city.score ?? null,
        home_away: city.home_away ?? null,
        arrives_at: city.arrives_at ?? null,
      })),
    ),
  )

  const continentOrder = Object.fromEntries(
    continents.map((cont) => [
      cont.code,
      cont.countries.flatMap((c) => c.cities.map((city) => city.name)),
    ]),
  )

  const searchableCities = pinnedCities.map((c) => ({
    id: c.id,
    name: c.name,
    countryName: c.countryName,
    countryCode: c.countryCode,
    state: c.state,
    locked: c.locked,
    continent: c.continent,
  }))

  const continentLabels = Object.fromEntries(continents.map((cont) => [cont.code, cont.name]))

  return {
    pinnedCities,
    continentOrder,
    searchableCities,
    continentLabels,
  }
}
