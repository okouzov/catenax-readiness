# Известия за ново запитване до GATE

Настройката по-долу е отделна от публикуването на GitHub Pages. Публичната
форма продължава да записва директно в съществуващата колекция `leads`
дори ако имейл известията не са включени или изпращането се забави.

## Еднократна настройка от администратор на Firebase

1. В GitHub → **Settings → Secrets and variables → Actions → Variables**
   виж кой е `NEXT_PUBLIC_FIREBASE_PROJECT_ID`. Избери точно този проект
   във Firebase Console. Не активирай платения **Blaze** план без одобрение
   от собственика на проекта. Задайте предупреждение за бюджета в Google Cloud
   Billing; то предупреждава, но не спира разходите.
2. Инсталирай [официалното разширение Trigger Email](https://extensions.dev/extensions/firebase/firestore-send-email)
   в точния проект. Избери същата база Firestore (`(default)`), за
   **Email documents collection** въведи **`catenaxNotificationMail`**,
   а за **Default FROM address** посочи одобрения служебен подател.
   Настрой SMTP според указанията на администратора на пощата. Въведи
   парола, токен или други SMTP тайни само във Firebase/Secret Manager,
   не в GitHub, файловете на проекта или чат.
   Не отваряй колекцията за клиентски запис: текущите Firestore правила
   я блокират по подразбиране. Не се налага промяна на правилата.
3. Провери региона на базата. Избери [поддържан регион за функцията](https://firebase.google.com/docs/functions/locations),
   съвместим и възможно най-близък до базата. Пример: `europe-west1`
   само ако е подходящ за конкретната база. Регионът не е предположен.
4. На Windows отвори CMD в основната папка на репозиторито. Използвай
   Node.js 22 и [Firebase CLI](https://firebase.google.com/docs/cli). Изпълни:

   ```cmd
   npm --prefix functions ci
   npm --prefix functions test
   firebase login
   firebase deploy --only functions:catenax-notifications:notifyNewCatenaxEnquiry --project ТВОЯ_FIREBASE_PROJECT_ID
   ```

   При първото внедряване Firebase CLI ще поиска `CATENAX_NOTIFICATION_REGION`
   и `CATENAX_NOTIFICATION_RECIPIENT`. За реалната система получателят е
   **atanas.stavrev@gate-ai.eu**. Преди активиране потвърди, че д-р Ставрев
   има разрешен достъп до защитения списък. Кодът не създава акаунт и
   не изпраща парола. Не качвай създадените `functions/.env.*` файлове.
5. За тест използвай отделен Firebase проект или разрешена тестова пощенска
   кутия, преди да включиш реалния получател. Подай едно ясно означено
   тестово запитване. Провери, че се появяват един документ в `leads`,
   един съответстващ документ в `catenaxNotificationMail` с
   `delivery.state = SUCCESS` и един получен имейл. `SUCCESS` означава,
   че пощенският сървър е приел съобщението, не непременно че е в Inbox.
   При `ERROR` виж [проверка и повторение](https://firebase.google.com/docs/extensions/official/firestore-send-email/delivery-status).
   За спиране на новите известия спри/премахни само функцията
   `notifyNewCatenaxEnquiry`; това не спира публичната форма.

Само **нови записи** задействат известие. Съобщението съдържа заглавие и
линк към защитения списък без данни от формата. Повторно предадено събитие
не създава втори запис за имейл. Не трий и не променяй записите в пощенската
опашка, докато се обработват или събитието може да се повтори.
